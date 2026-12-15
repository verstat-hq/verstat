/**
 * A pattern of `map.exclude`, matched against a path from the project root. `*` and `?` match
 * within one directory, `**` matches any number of directories, and a pattern that ends with `/`
 * matches everything under that directory.
 */
export function globToRegExp(pattern: string): RegExp {
	const source = pattern.endsWith("/") ? `${pattern}**` : pattern;
	let expression = "";
	for (let i = 0; i < source.length; i++) {
		const char = source[i] ?? "";
		if (char === "*" && source[i + 1] === "*") {
			const wholeSegment =
				(i === 0 || source[i - 1] === "/") && (i + 2 === source.length || source[i + 2] === "/");
			if (wholeSegment && i + 2 === source.length) {
				expression += ".*";
				i += 1;
			} else if (wholeSegment) {
				expression += "(?:[^/]+/)*";
				i += 2;
			} else {
				expression += "[^/]*";
				i += 1;
			}
		} else if (char === "*") {
			expression += "[^/]*";
		} else if (char === "?") {
			expression += "[^/]";
		} else {
			expression += char.replace(/[.+^${}()|[\]\\]/g, "\\$&");
		}
	}
	return new RegExp(`^${expression}$`);
}
