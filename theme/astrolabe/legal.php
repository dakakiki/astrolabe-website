<?php
/**
 * A legal document — Terms of Service, Data Processing Agreement or Privacy
 * Policy — as the app serves it (inc/legal.php), with the date of its last
 * change and its contents.
 *
 * @package AstroLabe
 */

defined( 'ABSPATH' ) || exit;

$astrolabe_slug     = astrolabe_legal_slug();
$astrolabe_document = astrolabe_legal_current();
$astrolabe_names    = array(
	'terms'   => __( 'Terms of Service', 'astrolabe' ),
	'dpa'     => __( 'Data Processing Agreement', 'astrolabe' ),
	'privacy' => __( 'Privacy Policy', 'astrolabe' ),
);

get_header();
?>
<article class="page-article legal-doc">
	<header class="page-hero">
		<div class="wrap wrap-narrow">
			<div class="eyebrow"><?php esc_html_e( 'Legal', 'astrolabe' ); ?></div>
			<h1><?php echo esc_html( $astrolabe_document['title'] ?? $astrolabe_names[ $astrolabe_slug ] ); ?></h1>
			<?php if ( ! empty( $astrolabe_document['updated_on'] ) ) : ?>
				<p class="legal-version">
					<?php
					printf(
						/* translators: %s: date */
						esc_html__( 'Last updated %s', 'astrolabe' ),
						esc_html( astrolabe_legal_date( $astrolabe_document['updated_on'] ) )
					);
					?>
				</p>
			<?php endif; ?>
		</div>
	</header>

	<div class="wrap wrap-narrow">
		<?php if ( ! $astrolabe_document ) : ?>
			<div class="prose">
				<p><?php esc_html_e( 'This document cannot be shown right now. Please try again in a few minutes.', 'astrolabe' ); ?></p>
			</div>
		<?php else : ?>
			<?php if ( ! empty( $astrolabe_document['sections'] ) ) : ?>
				<nav class="legal-contents" aria-label="<?php esc_attr_e( 'Contents', 'astrolabe' ); ?>">
					<h2><?php esc_html_e( 'Contents', 'astrolabe' ); ?></h2>
					<ol>
						<?php foreach ( $astrolabe_document['sections'] as $astrolabe_section ) : ?>
							<li><a href="#<?php echo esc_attr( $astrolabe_section['id'] ); ?>"><?php echo esc_html( preg_replace( '/^\d+\.\s*/', '', $astrolabe_section['title'] ) ); ?></a></li>
						<?php endforeach; ?>
					</ol>
				</nav>
			<?php endif; ?>

			<div class="prose legal-text">
				<?php
				// The app renders the Markdown with raw HTML stripped; checked here again.
				echo wp_kses_post( astrolabe_legal_links( (string) $astrolabe_document['html'] ) );
				?>
			</div>

			<footer class="legal-foot">
				<p class="legal-others">
					<?php foreach ( ASTROLABE_LEGAL_DOCUMENTS as $astrolabe_other ) : ?>
						<?php if ( $astrolabe_other !== $astrolabe_slug ) : ?>
							<a href="<?php echo esc_url( astrolabe_legal_url( $astrolabe_other ) ); ?>"><?php echo esc_html( $astrolabe_names[ $astrolabe_other ] ); ?></a>
						<?php endif; ?>
					<?php endforeach; ?>
				</p>
			</footer>
		<?php endif; ?>
	</div>
</article>
<?php
get_footer();
