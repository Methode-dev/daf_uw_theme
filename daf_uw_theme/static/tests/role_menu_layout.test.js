import {describe, expect, test} from "@odoo/hoot";
import {LAYOUTS} from "@daf_uw_theme/appsbar/role_menu_layout";

// DAF spec QA9 §4.6 (AC-QA9-15): every entry of the role sidebar, staff and
// broker layouts, "not available yet" ones included, has a Font Awesome icon;
// an entry has the same icon in both layouts.

const entries = () =>
    LAYOUTS.flatMap((layout) =>
        layout.sections.flatMap((section) => section.items)
    );

describe.current.tags("desktop");

test("every entry has an icon", () => {
    for (const item of entries()) {
        expect(item.icon).toMatch(/^fa-[a-z0-9-]+$/, {
            message: `${item.label} has an icon`,
        });
    }
});

test("an entry has the same icon in both layouts", () => {
    const icons = new Map();
    for (const item of entries()) {
        const label = item.label.toString();
        if (icons.has(label)) {
            expect(item.icon).toBe(icons.get(label), {
                message: `${label}: one icon`,
            });
        }
        icons.set(label, item.icon);
    }
});
