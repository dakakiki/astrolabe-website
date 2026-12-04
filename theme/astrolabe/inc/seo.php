<?php
/**
 * Yoast SEO: the legal pages and a few site-wide choices (4 Dec 2026).
 *
 * Titles, descriptions, the social image and the organisation are entered in
 * Yoast (Yoast SEO → Settings, and the Yoast box on each page); the theme writes
 * no meta tags of its own.
 *
 * The legal pages (/legal/terms|dpa|privacy/, inc/legal.php) are theme routes
 * with no post behind them, so Yoast shows them as a "fallback" page: the site
 * name for a title, no canonical, no description. Here they get their own
 * title, description (the document's first paragraph), canonical, Open Graph
 * data, a WebPage in the schema graph and a place in the page sitemap.
 *
 * Every hook below is a Yoast filter: without Yoast none of it runs.
 *
 * @package AstroLabe
 */

defined( 'ABSPATH' ) || exit;

/** A legal document's description: its first paragraph as plain text, cut at a word. */
function astrolabe_legal_description( array $document, int $max = 155 ): string {
	$html = (string) ( $document['html'] ?? '' );
	$text = preg_match( '~<p[^>]*>(.*?)</p>~is', $html, $m ) ? $m[1] : $html;
	$text = html_entity_decode( wp_strip_all_tags( $text ), ENT_QUOTES | ENT_HTML5, 'UTF-8' );
	$text = trim( (string) preg_replace( '/\s+/u', ' ', $text ) );
	if ( mb_strlen( $text ) <= $max ) {
		return $text;
	}
	$cut = (string) preg_replace( '/\s+\S*$/u', '', mb_substr( $text, 0, $max ) );
	return rtrim( $cut, " ,.;:-–—(" ) . '…';
}

/** "2026-12-02" from the app as an ISO 8601 time, or ''. */
function astrolabe_legal_iso_date( ?string $date ): string {
	$time = $date ? strtotime( $date . ' 00:00:00 UTC' ) : false;
	return $time ? gmdate( 'c', $time ) : '';
}

/** The legal page of this request, as Yoast should present it, or null. */
function astrolabe_legal_seo(): ?array {
	$slug     = astrolabe_legal_slug();
	$document = '' !== $slug ? astrolabe_legal_current() : null;
	if ( ! $document ) {
		return null;
	}
	$title = $document['title'] . ' %%sep%% %%sitename%%';
	return array(
		'url'         => astrolabe_legal_url( $slug ),
		'title'       => $title,
		'name'        => function_exists( 'wpseo_replace_vars' ) ? wpseo_replace_vars( $title, array() ) : $document['title'] . ' – ' . get_bloginfo( 'name' ),
		'description' => astrolabe_legal_description( $document ),
		'modified'    => astrolabe_legal_iso_date( $document['updated_on'] ?? null ),
	);
}

// Title, description, canonical and Open Graph of a legal page.
add_filter(
	'wpseo_frontend_presentation',
	static function ( $presentation ) {
		$page = astrolabe_legal_seo();
		if ( null === $page || ! is_object( $presentation ) ) {
			return $presentation;
		}
		$presentation->title                  = $page['title'];
		$presentation->meta_description       = $page['description'];
		$presentation->canonical              = $page['url'];
		$presentation->permalink              = $page['url'];
		$presentation->open_graph_url         = $page['url'];
		$presentation->open_graph_title       = $page['title'];
		$presentation->open_graph_description = $page['description'];
		return $presentation;
	}
);

// A WebPage for a legal page in the schema graph (Yoast gives a fallback page only the WebSite).
add_filter(
	'wpseo_schema_graph',
	static function ( $graph, $context ) {
		$page = astrolabe_legal_seo();
		if ( null === $page || ! is_array( $graph ) ) {
			return $graph;
		}
		$site = is_object( $context ) && ! empty( $context->site_url ) ? $context->site_url : home_url( '/' );
		$node = array(
			'@type'       => 'WebPage',
			'@id'         => $page['url'],
			'url'         => $page['url'],
			'name'        => $page['name'],
			'description' => $page['description'],
			'isPartOf'    => array( '@id' => $site . '#website' ),
			'inLanguage'  => get_bloginfo( 'language' ),
		);
		if ( '' !== $page['modified'] ) {
			$node['dateModified'] = $page['modified'];
		}
		$graph[] = $node;
		return $graph;
	},
	10,
	2
);

// The legal pages in the page sitemap (page-sitemap.xml).
add_filter(
	'wpseo_sitemap_page_content',
	static function ( $content ) {
		foreach ( ASTROLABE_LEGAL_DOCUMENTS as $slug ) {
			$document = astrolabe_legal_fetch( $slug );
			if ( ! $document ) {
				continue;
			}
			$modified = astrolabe_legal_iso_date( $document['updated_on'] ?? null );
			$content .= "\t<url>\n\t\t<loc>" . esc_url( astrolabe_legal_url( $slug ) ) . "</loc>\n";
			if ( '' !== $modified ) {
				$content .= "\t\t<lastmod>" . esc_html( $modified ) . "</lastmod>\n";
			}
			$content .= "\t</url>\n";
		}
		return $content;
	}
);

// No "optimized with Yoast SEO vX" comments in the page source.
add_filter( 'wpseo_debug_markers', '__return_false' );

// The site has no search page: no SearchAction in the WebSite schema.
add_filter( 'disable_wpseo_json_ld_search', '__return_true' );
