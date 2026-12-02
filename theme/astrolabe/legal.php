<?php
/**
 * A legal document — Terms of Service, Data Processing Agreement or Privacy
 * Policy — as the app serves it (inc/legal.php): the version in force or an
 * earlier one (?version=), with its contents and every version.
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
			<?php if ( $astrolabe_document ) : ?>
				<p class="legal-version">
					<?php
					printf(
						/* translators: 1: version, 2: date */
						esc_html__( 'Version %1$s · in force from %2$s', 'astrolabe' ),
						esc_html( $astrolabe_document['version'] ),
						esc_html( astrolabe_legal_date( $astrolabe_document['effective_on'] ?? null ) )
					);
					?>
				</p>
			<?php endif; ?>
		</div>
	</header>

	<div class="wrap wrap-narrow">
		<?php if ( ! $astrolabe_document ) : ?>
			<div class="prose">
				<p>
					<?php
					echo esc_html(
						astrolabe_legal_version()
							? __( 'This version of the document does not exist.', 'astrolabe' )
							: __( 'This document cannot be shown right now. Please try again in a few minutes.', 'astrolabe' )
					);
					?>
				</p>
				<?php if ( astrolabe_legal_version() ) : ?>
					<p><a href="<?php echo esc_url( astrolabe_legal_url( $astrolabe_slug ) ); ?>"><?php esc_html_e( 'Read the current version', 'astrolabe' ); ?></a></p>
				<?php endif; ?>
			</div>
		<?php else : ?>
			<?php if ( empty( $astrolabe_document['current'] ) ) : ?>
				<p class="legal-notice">
					<?php esc_html_e( 'This is an earlier version.', 'astrolabe' ); ?>
					<a href="<?php echo esc_url( astrolabe_legal_url( $astrolabe_slug ) ); ?>"><?php esc_html_e( 'Read the current one', 'astrolabe' ); ?></a>
				</p>
			<?php endif; ?>
			<?php if ( ! empty( $astrolabe_document['draft'] ) ) : ?>
				<p class="legal-notice legal-draft">
					<strong><?php esc_html_e( 'Draft under legal review.', 'astrolabe' ); ?></strong>
					<?php esc_html_e( 'A lawyer is still reviewing this text, and it may change before launch. The parts in [brackets] are filled in then.', 'astrolabe' ); ?>
				</p>
			<?php endif; ?>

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
				<?php if ( ! empty( $astrolabe_document['versions'] ) ) : ?>
					<h2><?php esc_html_e( 'Versions', 'astrolabe' ); ?></h2>
					<ul class="legal-versions">
						<?php foreach ( $astrolabe_document['versions'] as $astrolabe_version ) : ?>
							<li>
								<?php if ( $astrolabe_version['version'] === $astrolabe_document['version'] ) : ?>
									<strong><?php echo esc_html( astrolabe_legal_date( $astrolabe_version['effective_on'] ?? null ) ?: $astrolabe_version['version'] ); ?></strong>
								<?php else : ?>
									<a href="<?php echo esc_url( astrolabe_legal_url( $astrolabe_slug, $astrolabe_version['version'] ) ); ?>"><?php echo esc_html( astrolabe_legal_date( $astrolabe_version['effective_on'] ?? null ) ?: $astrolabe_version['version'] ); ?></a>
								<?php endif; ?>
								<?php if ( ! empty( $astrolabe_version['summary'] ) ) : ?>
									<span>— <?php echo esc_html( $astrolabe_version['summary'] ); ?></span>
								<?php endif; ?>
							</li>
						<?php endforeach; ?>
					</ul>
				<?php endif; ?>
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
