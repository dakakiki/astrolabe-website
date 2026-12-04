<?php
/**
 * The Terms of Service, the Data Processing Agreement and the Privacy Policy,
 * at /legal/terms/, /legal/dpa/ and /legal/privacy/ (2 Dec 2026).
 *
 * The text is not kept in WordPress: the app holds it — the registration
 * records which text was accepted — and serves it from its public API
 * (GET <app>/api/v1/legal/<document>). These pages show what it serves, with
 * the date of the last change, so the site and the app can never disagree. A
 * change is made in the app's repository with a new date; nobody is notified
 * (user, 2 Dec 2026). The app links here, and its own old addresses redirect
 * here.
 *
 * A copy is cached for a few minutes, and the last good copy is kept, so the
 * page still opens while the app cannot be reached.
 *
 * @package AstroLabe
 */

defined( 'ABSPATH' ) || exit;

const ASTROLABE_LEGAL_DOCUMENTS = array( 'terms', 'dpa', 'privacy' );
const ASTROLABE_LEGAL_CACHE     = 600; // seconds

add_action(
	'init',
	static function (): void {
		add_rewrite_rule( '^legal/(terms|dpa|privacy)/?$', 'index.php?astrolabe_legal=$matches[1]', 'top' );
	}
);

// The rule exists from the moment the theme is switched on.
add_action( 'after_switch_theme', 'flush_rewrite_rules' );

add_filter(
	'query_vars',
	static function ( array $vars ): array {
		$vars[] = 'astrolabe_legal';
		return $vars;
	}
);

/** The document this request shows ('terms', 'dpa', 'privacy'), or ''. */
function astrolabe_legal_slug(): string {
	$slug = (string) get_query_var( 'astrolabe_legal' );
	return in_array( $slug, ASTROLABE_LEGAL_DOCUMENTS, true ) ? $slug : '';
}

/** A document's page on this site. */
function astrolabe_legal_url( string $slug ): string {
	return home_url( '/legal/' . $slug . '/' );
}

/**
 * The document from the app — title, updated_on, html, sections — or null when
 * the app cannot be reached and no copy was kept.
 *
 * @return array<string, mixed>|null
 */
function astrolabe_legal_fetch( string $slug ): ?array {
	$key      = 'astrolabe_legal_' . $slug;
	$fallback = 'astrolabe_legal_last_' . $slug;
	$cached   = get_transient( $key );
	if ( is_array( $cached ) ) {
		return $cached;
	}

	$response = wp_remote_get(
		astrolabe_app_url( '/api/v1/legal/' . rawurlencode( $slug ) ),
		array(
			'timeout' => 6,
			'headers' => array( 'Accept' => 'application/json' ),
		)
	);
	$status   = is_wp_error( $response ) ? 0 : (int) wp_remote_retrieve_response_code( $response );
	$body     = 200 === $status ? json_decode( wp_remote_retrieve_body( $response ), true ) : null;
	$document = is_array( $body ) && is_array( $body['data'] ?? null ) && isset( $body['data']['html'] ) ? $body['data'] : null;

	if ( null !== $document ) {
		set_transient( $key, $document, ASTROLABE_LEGAL_CACHE );
		update_option( $fallback, $document, false );
		return $document;
	}

	// The app is not answering: the last good copy, if there is one.
	$last = get_option( $fallback );
	return is_array( $last ) ? $last : null;
}

/** The document of this request, fetched once. */
function astrolabe_legal_current(): ?array {
	static $document = false;
	if ( false === $document ) {
		$slug     = astrolabe_legal_slug();
		$document = '' !== $slug ? astrolabe_legal_fetch( $slug ) : null;
	}
	return $document;
}

/**
 * Links between the documents (`/legal/dpa`, `/legal/terms#9-paid-plans`) point at
 * this site's pages, so they work wherever WordPress is installed.
 */
function astrolabe_legal_links( string $html ): string {
	return (string) preg_replace_callback(
		'~href="/legal/(terms|dpa|privacy)/?(#[^"]*)?"~',
		static fn( array $m ) => 'href="' . esc_url( astrolabe_legal_url( $m[1] ) . ( $m[2] ?? '' ) ) . '"',
		$html
	);
}

/** A date from the app (`2026-12-02`) in words. */
function astrolabe_legal_date( ?string $date ): string {
	if ( ! $date ) {
		return '';
	}
	$time = strtotime( $date . ' 00:00:00 UTC' );
	return $time ? wp_date( 'j F Y', $time, new DateTimeZone( 'UTC' ) ) : $date;
}

add_filter(
	'template_include',
	static function ( string $template ): string {
		if ( '' === astrolabe_legal_slug() ) {
			return $template;
		}
		if ( null === astrolabe_legal_current() ) {
			status_header( 503 );
			nocache_headers();
		} else {
			status_header( 200 );
		}
		return get_template_directory() . '/legal.php';
	}
);

// WordPress has no post here: no "not found", and the canonical redirect is our
// own — only to this site's address of the document (www → apex, `/legal/terms`
// → `/legal/terms/`), never a guess by WordPress.
add_filter(
	'pre_handle_404',
	static fn( $handled ) => '' !== astrolabe_legal_slug() ? true : $handled
);
add_filter(
	'redirect_canonical',
	static function ( $redirect, $requested ) {
		$slug = astrolabe_legal_slug();
		if ( '' === $slug ) {
			return $redirect;
		}
		$want = wp_parse_url( astrolabe_legal_url( $slug ) );
		$have = wp_parse_url( (string) $requested );
		if ( ! is_array( $want ) || ! is_array( $have ) ) {
			return false;
		}
		$same = strtolower( $have['host'] ?? '' ) === strtolower( $want['host'] ?? '' )
			&& ( $have['path'] ?? '' ) === ( $want['path'] ?? '' );
		if ( $same ) {
			return false;
		}
		return astrolabe_legal_url( $slug ) . ( isset( $have['query'] ) ? '?' . $have['query'] : '' );
	},
	10,
	2
);

add_filter(
	'pre_get_document_title',
	static function ( string $title ): string {
		$document = astrolabe_legal_current();
		return $document ? $document['title'] . ' – ' . get_bloginfo( 'name' ) : $title;
	}
);

add_filter(
	'body_class',
	static fn( array $classes ) => '' !== astrolabe_legal_slug() ? array_merge( $classes, array( 'legal-page' ) ) : $classes
);
