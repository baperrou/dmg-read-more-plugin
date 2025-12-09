(function (blocks, element, blockEditor, components, apiFetch) {
	const { registerBlockType } = blocks;
	const { createElement: el, useState, useEffect } = element;
	const { InspectorControls } = blockEditor;
	const { PanelBody, TextControl, Button } = components;

	// Helper: render the "Read More" markup.
	function ReadMoreOutput(props) {
		const { postId, postTitle, postUrl } = props.attributes;
		
		// If no post has been selected yet, show a helpful message.
		if (!postId) {
			return el(
				'p',
				{ className: 'dmg-read-more' },
				'No post selected yet. Choose one in the sidebar.'
			);
		}

		return el(
			'p',
			{ className: 'dmg-read-more' },
			'Read More: ',
			el(
				'a',
				{ href: postUrl },
				postTitle
			)
		);
	}

	registerBlockType('dmg/read-more-example', {
		edit: function (props) {
			const { attributes, setAttributes } = props;
			const [posts, setPosts] = useState([]);
			const [isLoading, setIsLoading] = useState(false);
			const [loadError, setLoadError] = useState('');
			const [searchTerm, setSearchTerm] = useState('');
			const [page, setPage] = useState(1);
			const [postIdInput, setPostIdInput] = useState('');

			// Load recent posts once when the block is first rendered.
			useEffect(function () {
				setIsLoading(true);
				setLoadError('');
				
				// Decide which endpoint to call based on searchTerm & set perPage
				var perPage = 5;
				var basePath = '/wp/v2/posts?per_page=' + perPage + '&orderby=date&order=desc&page=' + page;
				var path;
				
				if (searchTerm && searchTerm.trim() !== '') {
					// Search mode
					path = basePath + '&search=' + encodeURIComponent(searchTerm.trim());
				} else {
					// Default: recent posts
					path = basePath;
				}
				
				apiFetch({ path: path })
					.then(function (results) {
						setPosts(results || []);
						setIsLoading(false);
					})
					.catch(function (error) {
						setLoadError('Error loading posts.');
						setIsLoading(false);
						//disable after testing 
						console.error('Error fetching posts', error);
					});
			}, [searchTerm, page]); /* run again when searchTerm exists/changes */
			
			/* Search/load single post by ID */
			function loadPostById() {
				// Basic validation
				var trimmed = (postIdInput || '').trim();
				var id = parseInt(trimmed, 10);
			
				if (!trimmed) {
					setLoadError('Please enter a post ID.');
					return;
				}
			
				if (isNaN(id) || id <= 0) {
					setLoadError('Please enter a valid numeric post ID.');
					return;
				}
			
				setIsLoading(true);
				setLoadError('');
			
				apiFetch({ path: '/wp/v2/posts/' + id })
					.then(function (post) {
						// If the API didn’t return a post object, handle gracefully.
						if (!post || !post.id) {
							setLoadError('No post found with that ID.');
							setIsLoading(false);
							return;
						}
			
						// Directly update the block’s attributes from this post.
						setAttributes({
							postId: post.id,
							postTitle:
								post.title && post.title.rendered
									? post.title.rendered
									: '(no title)',
							postUrl: post.link
						});
			
						setPosts([post]); // show just this post in the list
						setPage(1);       // keep pagination sane
						
						setIsLoading(false);
					})
					.catch(function (error) {
						setLoadError('No post found with that ID.');
						setIsLoading(false);
						// eslint-disable-next-line no-console
						console.error('Error fetching post by ID', error);
					});
			}
			// Create the list of buttons for each recent post
			function renderPostList() {
				if (isLoading) {
					return el('p', null, 'Loading recent posts...');
				}

				if (loadError) {
					return el('p', null, loadError);
				}

				if (!posts || posts.length === 0) {
					if (searchTerm && searchTerm.trim() !== '') {
						return el('p', null, 'No posts found for this search.');
					}
					return el('p', null, 'No recent posts found.');
				}

				// When we have posts, show the list + pagination controls
				return el(
					'div',
					null,
					// 1) List of post buttons
					posts.map(function (post) {
						return el(
							'button',
							{
								key: post.id,
								type: 'button',
								onClick: function () {
									setAttributes({
										postId: post.id,
										postTitle:
											post.title && post.title.rendered
												? post.title.rendered
												: '(no title)',
										postUrl: post.link
									});
								},
								style: {
									display: 'block',
									width: '100%',
									textAlign: 'left',
									marginBottom: '4px',
									cursor: 'pointer'
								}
							},
							post.title && post.title.rendered
								? post.title.rendered
								: '(no title)'
						);
					}),
					// 2) Pagination controls
					el(
						'div',
						{
							style: {
								marginTop: '8px',
								display: 'flex',
								alignItems: 'center',
								justifyContent: 'space-between'
							}
						},
						el(
							Button,
							{
								isSecondary: true,
								disabled: page <= 1,
								onClick: function () {
									if (page > 1) {
										setPage(page - 1);
									}
								}
							},
							'Previous'
						),
						el(
							'span',
							null,
							'Page ',
							String(page)
						),
						el(
							Button,
							{
								isSecondary: true,
								onClick: function () {
									setPage(page + 1);
								}
							},
							'Next'
						)
					)
				);
			}

			// Sidebar controls
			const inspector = el(
				InspectorControls,
				null,
				el(
					PanelBody,
					{ title: 'Read More Settings', initialOpen: true },
					// Post ID search
					el(TextControl, {
						label: 'Post ID',
						placeholder: 'Enter a post ID…',
						value: postIdInput,
						onChange: function (value) {
							setPostIdInput(value);
						},
						help: 'Enter a post ID and click "Load by ID".'
					}),
					el(
						Button,
						{
							isSecondary: true,
							onClick: loadPostById,
							style: { marginBottom: '12px' }
						},
						'Load by ID'
					),
			
					// Keyword search
					el(TextControl, {
						label: 'Search posts',
						placeholder: 'Type to search posts…',
						value: searchTerm,
						onChange: function (value) {
							setSearchTerm(value);
							setPage(1); // reset to page 1 on new search
						},
						help: 'Leave empty to see recent posts.'
					}),
					el(
						'p',
						null,
						searchTerm && searchTerm.trim() !== '' ? 'Search results:' : 'Recent posts:'
					),
					renderPostList()
				)
			);

			// Main editor preview
			const preview = ReadMoreOutput(props);

			// Return both sidebar + preview
			return [inspector, preview];
		},

		save: function (props) {
			// Front-end output
			return ReadMoreOutput(props);
		}
	});
})(
	window.wp.blocks,
	window.wp.element,
	window.wp.blockEditor,
	window.wp.components,
	window.wp.apiFetch
);