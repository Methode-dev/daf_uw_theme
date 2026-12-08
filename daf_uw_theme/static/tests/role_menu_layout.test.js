import {describe, expect, test} from "@odoo/hoot";
import {allowTranslations} from "@web/../tests/web_test_helpers";
import {LAYOUTS} from "@daf_uw_theme/appsbar/role_menu_layout";

// DAF spec QA9 §4.6 (AC-QA9-15): every entry of the role sidebar, staff and
// broker layouts, "not available yet" ones included, has a Font Awesome icon;
// an entry has the same icon in both layouts.

const entries = () =>
    LAYOUTS.flatMap((layout) =>
        layout.sections.flatMap((section) => section.items)
    );

describe.current.tags("desktop");

// The labels are lazy translated strings: reading one needs translations.
test("every entry has an icon", () => {
    allowTranslations();
    for (const item of entries()) {
        expect(item.icon).toMatch(/^fa-[a-z0-9-]+$/, {
            message: `${item.label} has an icon`,
        });
    }
});

test("an entry has the same icon in both layouts", () => {
    allowTranslations();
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

// The holder's own screens (daf_base's « Collaborateurs », daf_onboarding's
// « Mandataires ») are menus of their own: without an entry here the sidebar
// never draws them, and a holder can only reach them by typing the URL.
test("the broker layout lists the holder's screens", () => {
    const broker = LAYOUTS.find((layout) => layout.root === "daf_policy.menu_daf_client_broker");
    const xmlids = broker.sections.flatMap((section) => section.items).map((item) => item.xmlid);
    expect(xmlids).toInclude("daf_base.menu_daf_collaborators_broker");
    expect(xmlids).toInclude("daf_onboarding.menu_daf_sub_branches");
    expect(xmlids).toInclude("daf_onboarding.menu_daf_partnership");
});

// « Contrats » was a "not available yet" placeholder while the broker's contracts
// screen already existed: a greyed entry nobody could open.
test("the broker's Contracts entry opens the contracts screen, not a placeholder", () => {
    allowTranslations();
    const broker = LAYOUTS.find((layout) => layout.root === "daf_policy.menu_daf_client_broker");
    const contracts = broker.sections
        .flatMap((section) => section.items)
        .find((item) => item.label.toString() === "Contracts");
    expect(contracts.tbd).not.toBe(true);
    expect(contracts.xmlid).toBe("daf_policy.menu_daf_contract_broker");
});

// US 3.0.07 / spec RBAC D18: « Audit » replaces « E-mails » in the staff
// sidebar (the e-mails, the attestation logs and the view-as journals sit
// under it).
test("the staff layout lists Audit, not E-mails", () => {
    const staff = LAYOUTS.find((layout) => layout.root === "daf_base.menu_daf_root");
    const xmlids = staff.sections.flatMap((section) => section.items).map((item) => item.xmlid);
    expect(xmlids).toInclude("daf_base.menu_daf_audit");
    expect(xmlids).not.toInclude("daf_base.menu_daf_mail");
});
