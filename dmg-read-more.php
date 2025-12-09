<?php
/**
 * Plugin Name: DMG Read More Example
 * Description: Custom block + WP-CLI command for read-more links.
 * Version: 1.0.0
 * Author: Beth Perrou
 */

if ( ! defined( 'ABSPATH' ) ) {
	 exit; // Exit if accessed directly.
 }

/**
  * Register the block script and block type.
  */
 function dmg_read_more_register_block() {
 
	 // 1. Register the JS file that contains the block.
	 wp_register_script(
		 'dmg-read-more-block',
		 plugins_url( 'block/index.js', __FILE__ ),
		 array( 'wp-blocks', 'wp-element', 'wp-block-editor', 'wp-components', 'wp-api-fetch' ), // dependencies
		 '0.1.0',
		 true
	 );
 
	 // 2. Register the block from block.json plus attach the editor script handle.
	 register_block_type(
		 __DIR__ . '/block',
		 array(
			 'editor_script' => 'dmg-read-more-block',
		 )
	 );
 }
add_action( 'init', 'dmg_read_more_register_block' );
/**
  * Register WP-CLI command, if WP-CLI is running.
  */
 if ( defined( 'WP_CLI' ) && WP_CLI ) {
 
	 require_once __DIR__ . '/cli/class-dmg-read-more-cli.php';
 
	 // Register: wp dmg-read-more search
	 WP_CLI::add_command( 'dmg-read-more', 'DMG_Read_More_CLI' );
 }