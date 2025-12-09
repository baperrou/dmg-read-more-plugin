# DMG Read More Plugin

This plugin contains two main features:

1. A custom Gutenberg block that allows editors to insert a "Read More" link for a selected post.
2. A WP-CLI command for scanning posts that contain this block within a date range.

---

## Gutenberg Block: DMG Read More Example

The block is registered inside the `/block/` folder.

### Block Features

- Supports selecting a post using:
  - Recent posts
  - Keyword search (paginated)
  - Direct Post ID input
- Persists the following block attributes:
  - postId
  - postTitle
  - postUrl
- Outputs HTML in the editor and frontend:

```
<p class="dmg-read-more">
	Read More: <a href="{postUrl}">{postTitle}</a>
</p>
```

### Editor Behavior

- Loads recent posts by default.
- Updates results when typing a search term.
- Supports pagination of search results.
- Allows loading a specific post using a numeric Post ID.
- Updates the preview when a post is selected.

---

## WP-CLI Command: dmg-read-more search

The plugin adds a CLI command to search for posts containing the block within a date range.

### Usage

```
wp dmg-read-more search [--date-after=YYYY-MM-DD] [--date-before=YYYY-MM-DD]
```

### Description

- If no dates are provided, the command defaults to the last 30 days.
- The query runs in batches for performance.
- Only published posts are checked.
- Searches for the block marker:

```
<!-- wp:dmg/read-more
```

- Matching post IDs are printed to STDOUT.
- If no posts match, a message is displayed.

### Examples

Default behavior (last 30 days):

```
wp dmg-read-more search
```

Custom date range:

```
wp dmg-read-more search --date-after=2025-01-01 --date-before=2025-02-01
```

---

## Folder Structure

```
dmg-read-more/
	dmg-read-more.php
	block/
		block.json
		index.js
		style.css
	cli/ (optional)
		class-dmg-read-more-cli.php
```

---

## Requirements

- WordPress 6.0 or higher
- PHP 7.4 or higher
- WP-CLI (optional but required for CLI command)

---

## Installation

1. Upload the plugin folder to `wp-content/plugins/`.
2. Activate the plugin from the WordPress admin.
3. The block will appear as "DMG Read More" in the block inserter.
4. If WP-CLI is available, run:

## Future Enhancements
 Simple
1. Custom post type support
2. Accessibility additions and/or attributes
 More Enhanced
3. Convert block into dynamic block using render_callback 
4. Use CLI to check for invalid block content






