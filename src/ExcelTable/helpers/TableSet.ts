export class Table {
    ids: string[] = [];
    constructor(startValues?: string[]) {
        if (startValues?.length) {
            this.ids = [...startValues];
        }
    }

    toggle(values: string | string[]) {
        if (typeof values === "string") {
            this.ids = this.ids.includes(values)
                ? this.ids.filter((el) => el !== values)
                : [...this.ids, values];
        } else {
            Array.from(new Set([...this.ids, ...values]));
        }
    }
}
