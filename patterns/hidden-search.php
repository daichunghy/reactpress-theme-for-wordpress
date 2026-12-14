<?php
/**
 * Title: Search form
 * Slug: reactpress-blog/hidden-search
 * Categories: reactpress-blog
 * Inserter: no
 *
 * @package ReactPress_For_WordPress
 */

$search_label = __( 'Search', 'reactpress-blog' );

echo get_comment_delimited_block_content(
	'core/search',
	array(
		'label'          => $search_label,
		'showLabel'      => false,
		'width'          => 100,
		'widthUnit'      => '%',
		'buttonText'     => $search_label,
		'buttonPosition' => 'button-inside',
		'buttonUseIcon'  => true,
		'className'      => 'rp-search-form',
	),
	''
);
