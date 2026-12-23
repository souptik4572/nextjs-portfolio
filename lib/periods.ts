const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export interface PeriodDate {
	/** Months since year 0, for comparing dates. An ongoing period ends after every date. */
	months: number;
	/** "Jul 2022", or "2021" when the text names no month. */
	label: string;
	ongoing: boolean;
}

/** Every date in free text such as "July 2022 - Present", in the order written. */
export function parsePeriod(period: string): PeriodDate[] {
	const dates = period.matchAll(
		/(?:\b([a-z]{3})[a-z]*\.?[\s-]+)?\b((?:19|20)\d{2})\b|\b(?:present|current|now|ongoing)\b/gi,
	);
	return Array.from(dates, ([, name = "", year]) => {
		if (!year) return { months: Number.MAX_SAFE_INTEGER, label: "now", ongoing: true };
		const month = MONTHS.findIndex((short) => short.toLowerCase() === name.toLowerCase());
		return {
			months: Number(year) * 12 + Math.max(month, 0),
			label: month < 0 ? year : `${MONTHS[month]} ${year}`,
			ongoing: false,
		};
	});
}
