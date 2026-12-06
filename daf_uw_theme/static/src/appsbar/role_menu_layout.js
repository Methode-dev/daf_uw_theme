/**
 * What the sidebar lists, and which entry is open (QA).
 *
 * Two fixed layouts, picked by what the user can reach:
 *  - DAF staff: four headings (not clickable) over their entries;
 *  - brokers: one flat list.
 * Anybody else (an Odoo administrator with no DAF role) keeps MuK's list of
 * apps and the stock navbar. An entry is the menu named by its xmlid, and is
 * left out when the user cannot reach that menu; one with no screen yet
 * (`tbd`) stays on, and says so when clicked.
 *
 * The entry that was clicked is the one open: the top navbar lists ITS
 * sub-menus (role_menu_navbar.js), not those of the app it sits in. It is kept
 * for the session; on a first load, or when the screen is no longer one of its
 * own, it is worked out from the screen on display.
 */

import { reactive } from "@odoo/owl";
import { browser } from "@web/core/browser/browser";
import { _t } from "@web/core/l10n/translation";
import { user } from "@web/core/user";

// A menu that only exists for DAF staff / for brokers: what tells them apart.
const STAFF_ROOT = "daf_base.menu_daf_root";
const BROKER_ROOT = "daf_policy.menu_daf_client_broker";

// `icon`: a Font Awesome 4.7 class, the same for an entry in both layouts
// (QA9 §4.6); it stands alone, the label as its title, in the icon-only bar.
const tbd = (label, icon) => ({ label, icon, tbd: true });
// `sections`: the menu whose sub-menus the top navbar lists, when it is not the
// entry's own (the price grids sit in "Configuration" and share its menu).
const menu = (label, icon, xmlid, sections) => ({ label, icon, xmlid, sections });
// Odoo's own apps: for the DAF Super Admin only (and only when the menu is
// theirs to open).
const admin = (label, icon, xmlid) => ({ label, icon, xmlid, superAdmin: true });

export const LAYOUTS = [
    {
        root: STAFF_ROOT,
        sections: [
            {
                heading: _t("Dashboard"),
                items: [
                    menu(_t("Home"), "fa-home", "daf_base.menu_daf_dashboard"),
                    tbd(_t("Statistics"), "fa-bar-chart"),
                    tbd(_t("Announcements"), "fa-bullhorn"),
                    tbd(_t("Service status"), "fa-heartbeat"),
                    // The e-mail delivery log (DAF spec QA9-daf-email-console
                    // §4): the Broker Manager and the Super Admin only, so it is
                    // left out for the others like any menu they cannot open.
                    menu(_t("E-mails"), "fa-envelope-o", "daf_base.menu_daf_mail"),
                ],
            },
            {
                heading: _t("User management"),
                items: [
                    // The DAF staff list: the User Manager role and the Super
                    // Admin only (spec 270, AC-270-20), so it is left out for
                    // the others like any menu they cannot open.
                    menu(_t("Admin"), "fa-shield", "daf_base.menu_daf_staff"),
                    menu(_t("Brokers"), "fa-briefcase", "daf_base.menu_daf_brokers"),
                    menu(_t("Clients"), "fa-users", "daf_base.menu_daf_client"),
                ],
            },
            {
                heading: _t("Financial management"),
                items: [
                    menu(_t("Contracts"), "fa-file-text-o", "daf_base.menu_daf_contract"),
                    menu(_t("Quotes"), "fa-calculator", "daf_base.menu_daf_quote"),
                    menu(_t("Portfolio"), "fa-folder-open-o", "daf_base.menu_daf_portfolio"),
                    tbd(_t("Billing"), "fa-credit-card"),
                ],
            },
            {
                heading: _t("Product management"),
                items: [
                    menu(
                        _t("Price grids"),
                        "fa-table",
                        "daf_pricing.menu_daf_price_grid",
                        "daf_base.menu_daf_configuration"
                    ),
                    menu(_t("Products"), "fa-th-large", "daf_product.menu_daf_product"),
                ],
            },
            {
                items: [menu(_t("Signatures"), "fa-pencil-square-o", "sign_methode.menu_sign_root")],
            },
            {
                heading: _t("Administration"),
                items: [
                    admin(_t("Settings"), "fa-cog", "base.menu_administration"),
                    admin(_t("Apps"), "fa-cubes", "base.menu_management"),
                    admin(_t("Job Queue"), "fa-tasks", "queue_job.menu_queue_job_root"),
                ],
            },
        ],
    },
    {
        root: BROKER_ROOT,
        sections: [
            {
                items: [
                    { label: _t("Home"), icon: "fa-home", href: "/odoo" },
                    menu(_t("Products"), "fa-th-large", "daf_product.menu_daf_product_tiles"),
                    menu(_t("Clients"), "fa-users", "daf_policy.menu_daf_client_broker"),
                    menu(_t("Quotes"), "fa-calculator", "daf_policy.menu_daf_quote_broker"),
                    // The contracts list, and the credit notes below it in the navbar.
                    menu(
                        _t("Contracts"),
                        "fa-file-text-o",
                        "daf_policy.menu_daf_contract_broker"
                    ),
                    tbd(_t("Portfolio"), "fa-folder-open-o"),
                    tbd(_t("Statistics"), "fa-bar-chart"),
                    // The Account Holder's own screens (daf_base, daf_onboarding):
                    // left out for everybody else like any menu they cannot
                    // open, so a collaborator or a sub-branch's user sees
                    // neither. Without an entry here the sidebar never draws
                    // them, whatever the menu says.
                    menu(
                        _t("Collaborators"),
                        "fa-user-plus",
                        "daf_base.menu_daf_collaborators_broker"
                    ),
                    menu(
                        _t("Sub-branches"),
                        "fa-sitemap",
                        "daf_onboarding.menu_daf_sub_branches"
                    ),
                    // The firm's file and, once active, its pricelist: a portal page
                    // reached by a menu of daf_onboarding (an act_url).
                    menu(
                        _t("My Partnership"),
                        "fa-handshake-o",
                        "daf_onboarding.menu_daf_partnership"
                    ),
                ],
            },
        ],
    },
];

const STORAGE_KEY = "daf_role_menu_active";

function readStored() {
    try {
        return browser.sessionStorage.getItem(STORAGE_KEY) || null;
    } catch {
        return null; // storage can be blocked: the screen decides then
    }
}

/** The open entry's key, shared by the sidebar and the navbar. */
export const roleMenuState = reactive({ activeKey: readStored(), superAdmin: false });

/** What only the server knows about the user; call once, before rendering. */
export async function loadRoleFlags() {
    roleMenuState.superAdmin = await user.hasGroup("daf_base.group_daf_admin");
}

export function itemKey(item) {
    return item.xmlid || item.label.toString();
}

export function setActiveRoleItem(item) {
    roleMenuState.activeKey = itemKey(item);
    try {
        browser.sessionStorage.setItem(STORAGE_KEY, roleMenuState.activeKey);
    } catch {
        // kept in memory only
    }
}

/** The layout's sections, each entry resolved to its menu; [] = stock. */
export function getRoleSections(menuService) {
    const menus = new Map(
        menuService
            .getAll()
            .filter((m) => m.xmlid)
            .map((m) => [m.xmlid, m])
    );
    const layout = LAYOUTS.find((l) => menus.has(l.root));
    if (!layout) {
        return [];
    }
    const sections = [];
    for (const section of layout.sections) {
        const items = [];
        for (const item of section.items) {
            const target = item.xmlid ? menus.get(item.xmlid) : null;
            if (item.xmlid && !target) {
                continue; // the user cannot reach that screen
            }
            if (item.superAdmin && !roleMenuState.superAdmin) {
                continue;
            }
            // The menu the top navbar draws its sub-menus from.
            const sectionsMenu = (item.sections && menus.get(item.sections)) || target;
            items.push({ ...item, menu: target, sectionsMenu });
        }
        if (items.length) {
            sections.push({ heading: section.heading, items });
        }
    }
    return sections;
}

/** The menu itself, or the first screen below it (a parent may have none). */
export function firstScreen(menuService, menu) {
    if (menu.actionID) {
        return menu;
    }
    for (const id of menu.children || []) {
        const found = firstScreen(menuService, menuService.getMenu(id));
        if (found) {
            return found;
        }
    }
    return null;
}

/** Is ``actionId`` the screen of ``menu`` or of one of its sub-menus? */
function belongsTo(menuService, menu, actionId) {
    return (
        menu.actionID === actionId ||
        (menu.children || []).some((id) =>
            belongsTo(menuService, menuService.getMenu(id), actionId)
        )
    );
}

/**
 * The entry that is open, or null when there is no layout or no entry owns the
 * screen (the stock navbar then stands in).
 */
export function activeRoleItem(menuService, actionService) {
    const items = getRoleSections(menuService)
        .flatMap((section) => section.items)
        .filter((item) => item.menu);
    if (!items.length) {
        return null;
    }
    const actionId = actionService.currentController?.action?.id;
    const owns = (item) => belongsTo(menuService, item.sectionsMenu, actionId);
    const clicked = items.find((item) => itemKey(item) === roleMenuState.activeKey);
    if (clicked && (!actionId || owns(clicked))) {
        return clicked;
    }
    // Not clicked, or left for a screen that is not its own: an entry that IS
    // that screen first ("Devis" before the "Portfolio" it sits in).
    return (
        items.find((item) => item.menu.actionID === actionId) ||
        items.find(owns) ||
        null
    );
}
