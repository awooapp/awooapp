import { useSuspenseQuery } from "@tanstack/react-query";
import { useMemo } from "react";

import { languagesOptions } from "~/api/data";
import { useLocale } from "~/i18n";

// The browser's preferred languages that appear in our catalog.
export function useBrowserLanguages(limit = 5): Array<string> {
	const [locale] = useLocale();
	const { data: languages } = useSuspenseQuery(languagesOptions({ locale, order: ["name"] }));

	return useMemo(() => {
		const ids = new Set(languages.map(({ id }) => id));

		return [...new Set(navigator.languages.map((tag) => tag.split("-")[0]!.toLowerCase()))]
			.filter((id) => ids.has(id))
			.slice(0, limit);
	}, [languages, limit]);
}
