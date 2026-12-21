fn outside_comments(css: &str) -> String {
    let mut text = String::new();
    let mut rest = css;
    while let Some((before, comment)) = rest.split_once("/*") {
        text.push_str(before);
        rest = comment.split_once("*/").map_or("", |(_, after)| after);
    }
    text + rest
}

fn stray_lines(css: &str) -> Vec<String> {
    outside_comments(css)
        .lines()
        .map(str::trim)
        .filter(|line| !line.is_empty() && !line.starts_with("@define-color "))
        .map(str::to_string)
        .collect()
}

#[test]
fn tokens_css_holds_only_colour_definitions_outside_comments() {
    let stray = stray_lines(include_str!("../resources/tokens.css"));

    assert_eq!(stray, Vec::<String>::new());
}
