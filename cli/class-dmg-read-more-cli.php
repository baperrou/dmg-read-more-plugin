<?php
 
 /**
  * WP-CLI: dmg-read-more search
  */
if ( ! defined( 'ABSPATH' ) ) {
  exit;
}
  
  if ( defined( 'WP_CLI' ) && WP_CLI && ! class_exists( 'DMG_Read_More_CLI' ) ) {

	 /**
	  * Commands for the DMG Read More plugin.
	  */
	 class DMG_Read_More_CLI {
 
		 /**
		  * Search for posts containing the DMG Read More block within a date range.
		  *
		  * ## OPTIONS
		  *
		  * [--date-after=<date>]
		  * : Lower bound for post_date (inclusive). Format: YYYY-MM-DD
		  *
		  * [--date-before=<date>]
		  * : Upper bound for post_date (inclusive). Format: YYYY-MM-DD
		  *
		  * ## EXAMPLES
		  *
		  *     # Default: last 30 days
		  *     wp dmg-read-more search
		  *
		  *     # Custom range
		  *     wp dmg-read-more search --date-after=2025-11-01 --date-before=2025-12-01
		  *
		  * @when after_wp_load
		  */
		 public function search( $args, $assoc_args ) {
 
			 // 1. Determine date range (defaults: last 30 days).
			 $date_before = isset( $assoc_args['date-before'] ) ? $assoc_args['date-before'] : null;
			 $date_after  = isset( $assoc_args['date-after'] ) ? $assoc_args['date-after'] : null;
 
			 // If both omitted, default to last 30 days ending today.
			 if ( ! $date_before && ! $date_after ) {
				 $date_before = current_time( 'Y-m-d' );
				 $date_after  = gmdate( 'Y-m-d', strtotime( '-30 days', strtotime( $date_before ) ) );
			 }
 
			 // Basic date validation: ensure format is roughly YYYY-MM-DD.
			 foreach ( array( 'date-before' => $date_before, 'date-after' => $date_after ) as $label => $value ) {
				 if ( $value && ! preg_match( '/^\d{4}-\d{2}-\d{2}$/', $value ) ) {
					 WP_CLI::error( sprintf( 'Invalid %s value. Expected YYYY-MM-DD, got: %s', $label, $value ) );
				 }
			 }
 
			 // 2. Build WP_Query args.
			 $date_query = array(
				 'inclusive' => true,
			 );
 
			 if ( $date_after ) {
				 $date_query['after'] = $date_after;
			 }
			 if ( $date_before ) {
				 $date_query['before'] = $date_before;
			 }
 
			 $query_args = array(
				 'post_type'      => 'post',
				 'post_status'    => 'publish',
				 'date_query'     => array( $date_query ),
				 'posts_per_page' => 500,          // Batch size
				 'orderby'        => 'date',
				 'order'          => 'DESC',
				 'no_found_rows'  => true,         // Performance: no pagination count
			 );
 
			 $block_marker = '<!-- wp:dmg/read-more';
			 $page         = 1;
			 $found_any    = false;
 
			 WP_CLI::log( sprintf(
				 'Searching for posts containing "%s" between %s and %s...',
				 $block_marker,
				 $date_after ?: '(no lower bound)',
				 $date_before ?: '(no upper bound)'
			 ) );
 
			 do {
				 $query_args['paged'] = $page;
 
				 $q = new WP_Query( $query_args );
 
				 if ( ! $q->have_posts() ) {
					 break;
				 }
 
				 foreach ( $q->posts as $post ) {
					 // $post is a WP_Post object.
					 if ( false !== strpos( $post->post_content, $block_marker ) ) {
						 WP_CLI::line( $post->ID );
						 $found_any = true;
					 }
				 }
 
				 // Free memory before next loop iteration.
				 wp_reset_postdata();
 
				 $page++;
			 } while ( true );
 
			 if ( ! $found_any ) {
				 WP_CLI::log( 'No posts found containing the DMG Read More block for the given date range.' );
			 } else {
				 WP_CLI::log( 'Search complete.' );
			 }
		 }
	 }
 
	 WP_CLI::add_command( 'dmg-read-more', 'DMG_Read_More_CLI' );
 }
