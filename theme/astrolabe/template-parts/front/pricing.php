<?php
/**
 * Pricing: the free trial, and the plans (Site content → Plans).
 *
 * The trial is the main way in. A plan with a Freemius plan ID also gets a
 * "Buy" button to Freemius' hosted checkout, for those who want to buy now;
 * after paying they sign in or register in the app and the plan attaches.
 *
 * @package AstroLabe
 */

defined( 'ABSPATH' ) || exit;

$s     = astrolabe_section( 'pricing' );
$plans = astrolabe_items( 'plan' );
// When one plan has a tag, the others keep its space so the names stay in line.
$tagged = (bool) array_filter( array_column( $plans, 'tag' ) );
?>
<section class="section section-after" id="pricing">
	<div class="wrap">
		<div class="section-head center">
			<div class="eyebrow"><?php echo esc_html( $s['eyebrow'] ); ?></div>
			<h2><?php echo astrolabe_inline( $s['title'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></h2>
			<?php if ( $s['lede'] ) : ?>
				<p><?php echo esc_html( $s['lede'] ); ?></p>
			<?php endif; ?>
		</div>
		<div class="trial-banner">
			<?php echo astrolabe_mark(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			<div>
				<h3><?php echo esc_html( $s['banner_title'] ); ?></h3>
				<p><?php echo esc_html( $s['banner_text'] ); ?></p>
			</div>
			<a class="btn btn-primary" href="<?php echo esc_url( astrolabe_signup_url() ); ?>"><?php echo esc_html( $s['banner_cta'] ); ?></a>
		</div>
		<?php $can_buy = false; ?>
		<?php if ( $plans ) : ?>
			<div class="plans" style="--plans: <?php echo (int) min( count( $plans ), 3 ); ?>">
				<?php foreach ( $plans as $plan ) : ?>
					<div class="plan<?php echo $plan['featured'] ? ' featured' : ''; ?>">
						<?php if ( $plan['tag'] ) : ?>
							<span class="tag"><?php echo esc_html( $plan['tag'] ); ?></span>
						<?php elseif ( $tagged ) : ?>
							<span class="tag is-empty" aria-hidden="true">&nbsp;</span>
						<?php endif; ?>
						<h3><?php echo esc_html( $plan['title'] ); ?></h3>
						<p class="for"><?php echo esc_html( $plan['for'] ); ?></p>
						<div class="price"><b><?php echo esc_html( $plan['price'] ); ?></b><span><?php echo esc_html( $plan['period'] ); ?></span></div>
						<?php if ( $plan['yearly'] ) : ?>
							<div class="yearly"><?php echo esc_html( $plan['yearly'] ); ?></div>
						<?php endif; ?>
						<?php $checkout = astrolabe_checkout_url( (int) ( $plan['freemius_plan_id'] ?? 0 ) ); ?>
						<?php if ( $checkout ) : ?>
							<?php $can_buy = true; ?>
							<div class="plan-foot">
								<a class="btn" href="<?php echo esc_url( $checkout ); ?>" rel="nofollow">
									<?php echo astrolabe_icon( 'payment' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
									<?php
									/* translators: %s: plan name */
									echo esc_html( sprintf( __( 'Buy %s', 'astrolabe' ), $plan['title'] ) );
									?>
								</a>
							</div>
						<?php endif; ?>
					</div>
				<?php endforeach; ?>
			</div>
		<?php endif; ?>
		<?php if ( $can_buy && $s['buy_note'] ) : ?>
			<p class="pricing-note pricing-buy-note"><?php echo esc_html( $s['buy_note'] ); ?></p>
		<?php endif; ?>
		<?php if ( $s['note'] ) : ?>
			<p class="pricing-note"><?php echo esc_html( $s['note'] ); ?></p>
		<?php endif; ?>
	</div>
</section>
