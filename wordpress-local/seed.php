<?php
require '/wordpress/wp-load.php';

$guard = <<<'GUARD'
<?php
/**
 * Plugin Name: Lightning QA local guard
 */
add_filter('pre_wp_mail', '__return_true', PHP_INT_MAX);
add_action('rest_api_init', function () {
    register_rest_route('lightning-qa/v1', '/fixture', [
        'methods' => 'GET',
        'permission_callback' => '__return_true',
        'callback' => function () {
            return [
                'fixture' => 'lightning-local-wp-v1',
                'environment' => wp_get_environment_type(),
                'mail_suppressed' => apply_filters('pre_wp_mail', null, []) === true,
                'external_http_blocked' => defined('WP_HTTP_BLOCK_EXTERNAL') && WP_HTTP_BLOCK_EXTERNAL,
            ];
        },
    ]);
});
GUARD;
wp_mkdir_p(WPMU_PLUGIN_DIR);
if (file_put_contents(WPMU_PLUGIN_DIR . '/lightning-local-guard.php', $guard) === false) {
    throw new RuntimeException('Could not install local-only guard');
}
update_option('blogname', 'Lightning QA Sandbox');
update_option('blogdescription', 'Disposable synthetic WordPress fixtures — not production.');
update_option('blog_public', 0);
update_option('users_can_register', 0);
update_option('default_comment_status', 'closed');
update_option('default_ping_status', 'closed');

$admins = get_users(['role' => 'administrator']);
if (count($admins) !== 1 || $admins[0]->user_login !== 'admin') {
    throw new RuntimeException('Unexpected initial administrator; stop the fixture setup');
}
wp_set_password('__QA_ADMIN_PASSWORD__', $admins[0]->ID);

$users = [
    ['qa_editor', 'editor', '__QA_EDITOR_PASSWORD__'],
    ['qa_subscriber', 'subscriber', '__QA_SUBSCRIBER_PASSWORD__'],
];
foreach ($users as [$login, $role, $password]) {
    $id = wp_insert_user([
        'user_login' => $login, 'user_pass' => $password,
        'user_email' => $login . '@example.invalid', 'role' => $role,
    ]);
    if (is_wp_error($id)) throw new RuntimeException($id->get_error_message());
}
$editor = get_user_by('login', 'qa_editor');
$fixtures = [
    ['qa-published', 'QA Published Article', 'publish', 'post', 'Synthetic published content.'],
    ['qa-draft', 'QA Draft Article', 'draft', 'post', 'Synthetic draft; not publicly visible.'],
    ['qa-private', 'QA Private Article', 'private', 'post', 'Synthetic private content.'],
    ['qa-unicode', 'QA Unicode — café 日本語', 'publish', 'post', 'Synthetic character boundary fixture.'],
    ['qa-page', 'QA Example Page', 'publish', 'page', 'Synthetic page content.'],
];
foreach ($fixtures as [$slug, $title, $status, $type, $content]) {
    $id = wp_insert_post([
        'post_name' => $slug, 'post_title' => $title, 'post_status' => $status,
        'post_type' => $type, 'post_content' => $content, 'post_author' => $editor->ID,
        'comment_status' => 'closed', 'ping_status' => 'closed',
    ], true);
    if (is_wp_error($id)) throw new RuntimeException($id->get_error_message());
}
