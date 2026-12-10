<?php
/**
 * Theme setup, assets and Customizer settings.
 *
 * @package AstroLabe
 */

defined( 'ABSPATH' ) || exit;

const ASTROLABE_VERSION = '0.1.0';

// GSAP (https://gsap.com, "no charge" standard license), served from assets/vendor/gsap.
const ASTROLABE_GSAP = '3.15.1';

add_action(
	'after_setup_theme',
	static function (): void {
		load_theme_textdomain( 'astrolabe', get_template_directory() . '/languages' );

		add_theme_support( 'title-tag' );
		add_theme_support( 'html5', array( 'search-form', 'gallery', 'caption', 'style', 'script', 'navigation-widgets' ) );
		add_theme_support( 'responsive-embeds' );
		add_post_type_support( 'page', 'excerpt' );
		add_theme_support( 'editor-styles' );
		add_editor_style( array( 'assets/fonts/fonts.css', 'assets/css/editor.css' ) );

		register_nav_menus(
			array(
				'primary'      => __( 'Header', 'astrolabe' ),
				'footer_legal' => __( 'Footer — legal', 'astrolabe' ),
			)
		);
	}
);

/* ---------------- Assets ---------------- */

add_action(
	'wp_enqueue_scripts',
	static function (): void {
		$uri  = get_template_directory_uri();
		$path = get_template_directory();
		$ver  = static fn( string $file ): string => ASTROLABE_VERSION . '.' . (string) filemtime( $path . $file );

		$defer = array(
			'strategy'  => 'defer',
			'in_footer' => true,
		);

		// Fonts are served with the theme (assets/fonts), so the site asks no other host for anything.
		wp_enqueue_style( 'astrolabe-fonts', $uri . '/assets/fonts/fonts.css', array(), $ver( '/assets/fonts/fonts.css' ) );
		wp_enqueue_style( 'astrolabe', $uri . '/assets/css/site.css', array( 'astrolabe-fonts' ), $ver( '/assets/css/site.css' ) );
		wp_enqueue_script( 'astrolabe', $uri . '/assets/js/site.js', array(), $ver( '/assets/js/site.js' ), $defer );

		// Motion only where it is used: the front page.
		if ( is_front_page() ) {
			$gsap = $uri . '/assets/vendor/gsap/';
			wp_enqueue_script( 'gsap', $gsap . 'gsap.min.js', array(), ASTROLABE_GSAP, $defer );
			wp_enqueue_script( 'gsap-scrolltrigger', $gsap . 'ScrollTrigger.min.js', array( 'gsap' ), ASTROLABE_GSAP, $defer );
			wp_enqueue_script( 'gsap-drawsvg', $gsap . 'DrawSVGPlugin.min.js', array( 'gsap' ), ASTROLABE_GSAP, $defer );
			wp_enqueue_script( 'gsap-splittext', $gsap . 'SplitText.min.js', array( 'gsap' ), ASTROLABE_GSAP, $defer );
			wp_enqueue_script( 'astrolabe-motion', $uri . '/assets/js/motion.js', array( 'astrolabe', 'gsap', 'gsap-scrolltrigger', 'gsap-drawsvg', 'gsap-splittext' ), $ver( '/assets/js/motion.js' ), $defer );
		}
	}
);

// The visitor's night/day choice, applied before first paint (same key as the prototype).
// On the front page, .js-motion keeps the hero hidden until motion.js starts its entrance —
// never with reduced motion, and never for longer than 4 s if the script does not run.
add_action(
	'wp_head',
	static function (): void {
		$script = "try{if(localStorage.getItem('astrolabe.site.theme')==='day'){document.documentElement.dataset.theme='day';}}catch(e){}";
		if ( is_front_page() ) {
			$script .= "try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches){var d=document.documentElement;d.classList.add('js-motion');setTimeout(function(){if(!window.astrolabeMotion){d.classList.remove('js-motion');}},4000);}}catch(e){}";
		}
		wp_print_inline_script_tag( $script );
		echo '<meta name="theme-color" content="#090d1b">' . "\n";
	},
	1
);

// The fonts the first screen needs start loading with the page.
add_action(
	'wp_head',
	static function (): void {
		$fonts = array( 'newsreader-normal-latin.woff2', 'inter-tight-latin.woff2' );
		if ( is_front_page() ) {
			$fonts[] = 'newsreader-italic-latin.woff2';
		}
		foreach ( $fonts as $font ) {
			printf( '<link rel="preload" href="%s" as="font" type="font/woff2" crossorigin>' . "\n", esc_url( get_theme_file_uri( 'assets/fonts/' . $font ) ) );
		}
	},
	2
);

// The mark's icons (same files as the app) until a Site Icon is chosen in the Customizer.
add_action(
	'wp_head',
	static function (): void {
		if ( has_site_icon() ) {
			return;
		}
		printf( '<link rel="icon" href="%s" sizes="48x48">' . "\n", esc_url( get_theme_file_uri( 'assets/logo/favicon.ico' ) ) );
		printf( '<link rel="icon" href="%s" type="image/svg+xml">' . "\n", esc_url( get_theme_file_uri( 'assets/logo/favicon.svg' ) ) );
		printf( '<link rel="apple-touch-icon" href="%s">' . "\n", esc_url( get_theme_file_uri( 'assets/logo/apple-touch-icon.png' ) ) );
	}
);

/* ---------------- Customizer ---------------- */

add_action(
	'customize_register',
	static function ( WP_Customize_Manager $wp_customize ): void {
		$wp_customize->add_section(
			'astrolabe',
			array(
				'title'    => __( 'AstroLabe', 'astrolabe' ),
				'priority' => 30,
			)
		);

		$fields = array(
			'app_url'          => array( __( 'App address', 'astrolabe' ), 'url', 'esc_url_raw', 'https://app.astrolabepractice.com', __( 'Sign in and "Start free trial" (/register) point here, and the legal pages (/legal/…) read their text from its API.', 'astrolabe' ) ),
			'contact_email'    => array( __( 'Contact email', 'astrolabe' ), 'email', 'sanitize_email', 'hello@astrolabepractice.com', __( 'Shown in the footer.', 'astrolabe' ) ),
			'business'         => array( __( 'Name in the footer', 'astrolabe' ), 'text', 'sanitize_text_field', 'AstroLabe Practice', __( 'After "©" and the year.', 'astrolabe' ) ),
			'footer_note'      => array( __( 'Footer note', 'astrolabe' ), 'text', 'sanitize_text_field', 'No ads. No tracking. No selling data.', __( 'Keep it true: change it if analytics with cookies is ever added.', 'astrolabe' ) ),
			'freemius_product' => array( __( 'Freemius product ID', 'astrolabe' ), 'number', 'absint', '47233', __( 'The "Buy" buttons of the plans open the Freemius checkout of this product (each plan has its own plan ID). 0 hides them.', 'astrolabe' ) ),
		);

		foreach ( $fields as $key => list( $label, $type, $sanitize, $default, $description ) ) {
			$wp_customize->add_setting(
				'astrolabe_' . $key,
				array(
					'default'           => $default,
					'sanitize_callback' => $sanitize,
				)
			);
			$wp_customize->add_control(
				'astrolabe_' . $key,
				array(
					'label'       => $label,
					'description' => $description,
					'section'     => 'astrolabe',
					'type'        => $type,
				)
			);
		}
	}
);

/* ---------------- Menus without a menu ---------------- */

/** Header links used until a "Header" menu is assigned. */
function astrolabe_primary_fallback(): void {
	$links = array(
		'features' => __( 'Features', 'astrolabe' ),
		'charts'   => __( 'Charts', 'astrolabe' ),
		'privacy'  => __( 'Privacy', 'astrolabe' ),
		'pricing'  => __( 'Pricing', 'astrolabe' ),
		'faq'      => __( 'FAQ', 'astrolabe' ),
	);
	foreach ( $links as $id => $label ) {
		printf( '<a href="%s">%s</a>', esc_url( astrolabe_anchor( $id ) ), esc_html( $label ) );
	}
}

/** Legal links used until a "Footer — legal" menu is assigned: this site's legal pages (inc/legal.php). */
function astrolabe_legal_fallback(): void {
	$links = array(
		astrolabe_legal_url( 'privacy' ) => __( 'Privacy', 'astrolabe' ),
		astrolabe_legal_url( 'terms' )   => __( 'Terms', 'astrolabe' ),
		astrolabe_legal_url( 'dpa' )     => __( 'Data processing', 'astrolabe' ),
	);
	echo '<ul>';
	foreach ( $links as $url => $label ) {
		printf( '<li><a href="%s">%s</a></li>', esc_url( $url ), esc_html( $label ) );
	}
	echo '</ul>';
}

/** Header links: the items of the Header menu as bare links, or the section anchors. */
function astrolabe_primary_links(): void {
	$locations = get_nav_menu_locations();
	$items     = empty( $locations['primary'] ) ? array() : wp_get_nav_menu_items( $locations['primary'] );
	if ( ! $items ) {
		astrolabe_primary_fallback();
		return;
	}
	foreach ( $items as $item ) {
		if ( (int) $item->menu_item_parent ) {
			continue;
		}
		printf( '<a href="%s">%s</a>', esc_url( $item->url ), esc_html( $item->title ) );
	}
}

/* ---------------- Nothing from other sites ---------------- */

// WordPress' emoji script fetches images from s.w.org; the site shows no emoji, and since
// the fonts and GSAP are served with the theme, a visitor's browser talks to no other host.
add_action(
	'init',
	static function (): void {
		remove_action( 'wp_head', 'print_emoji_detection_script', 7 );
		remove_action( 'wp_print_styles', 'print_emoji_styles' );
		remove_filter( 'the_content_feed', 'wp_staticize_emoji' );
		remove_filter( 'comment_text_rss', 'wp_staticize_emoji' );
		remove_filter( 'wp_mail', 'wp_staticize_emoji_for_email' );
		add_filter( 'emoji_svg_url', '__return_false' );
	}
);
