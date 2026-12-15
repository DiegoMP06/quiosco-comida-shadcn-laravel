export const formatDateTime = (dateString: string) => {
    try {
        const date = new Date(dateString);
        return new Intl.DateTimeFormat("es-MX", {
            dateStyle: "medium",
            timeStyle: "short",
        }).format(date);
    } catch {
        return dateString;
    }
};
