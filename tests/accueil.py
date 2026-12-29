"""Après compilation, exécuter avec python tests/accueil.py (Playwright et Chromium)."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

GAME = Path(__file__).resolve().parents[1] / "RugbyManager.html"
URL = "http://localhost/RugbyManager.html"


def check(browser):
    context = browser.new_context()
    context.route(URL, lambda route: route.fulfill(path=GAME, content_type="text/html"))
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.set_default_timeout(7000)
    page.goto(URL)
    view = page.evaluate

    def click(action):
        page.locator(f'[data-act="{action}"]').first.click()

    def choose(team):
        page.locator(f'[data-act="choose"][data-id="{team}"]').click()

    def new():
        page.locator('[data-page="plus"]').first.click()
        click("new")

    assert page.locator(".wc-card").count() == 2
    view("document.fonts.ready")
    for width, height in [(320, 620), (390, 844), (768, 1024), (1366, 768), (1600, 900)]:
        page.set_viewport_size({"width": width, "height": height})
        assert view("document.documentElement.scrollWidth <= innerWidth")
        assert view("[...document.querySelectorAll('.wc-card')].every(b=>b.getBoundingClientRect().bottom<=innerHeight)")
        assert view("[...document.querySelectorAll('.wc-label')].every(el=>el.clientHeight<2.1*parseFloat(getComputedStyle(el).lineHeight))")

    page.keyboard.press("ArrowRight")
    page.keyboard.press("Enter")
    assert page.locator("#customName").is_visible()
    page.keyboard.press("Escape")
    click("wc-existing")
    assert page.locator('[data-act="choose"]').count() == view("DATA.clubs.length+NATIONAL.length")
    page.fill("#wc-query", "begles")
    assert page.locator('[data-id="union-bordeaux-begles"]').is_visible()
    page.select_option("#pickleague", "PROD2")
    click("wc-reset")
    page.select_option("#pickleague", "PROD2")
    choose("oyonnax")
    assert not page.locator(".wc-warning").count()
    page.keyboard.press("Escape")
    assert view("s===null && !localStorage.getItem(KEY)")
    choose("oyonnax")
    page.fill("#manager", "Lou Martin")
    page.check("#strict")
    click("startnew")
    state = '[s.id,s.manager,s.week,s.year,s.strict]'
    assert view(state) == ["oyonnax", "Lou Martin", 1, 2026, True]
    original = view("localStorage.getItem(KEY)")
    export = view("JSON.stringify(s)")
    page.reload()
    assert view(state) == ["oyonnax", "Lou Martin", 1, 2026, True]
    assert page.locator(".vm").is_visible()
    new()
    click("wc-custom")
    click("wc-ready")
    assert page.locator("#customName").evaluate("el=>el===document.activeElement")

    def fill_club():
        page.fill("#customName", "RC des Alpes")
        page.fill("#customCity", "Annecy")
        page.fill("#customTag", "RCA")
        page.fill("#customGround", "Stade du Lac")
        page.fill("#customColor", "#005555")
        page.fill("#customBudget", "845")
        page.select_option("#pickleague", "NAT2A")
        assert "RC des Alpes" in page.inner_text("#preview")
        replacement = page.locator("#wc-replace option").nth(1).get_attribute("value")
        page.select_option("#wc-replace", replacement)
        return replacement

    fill_club()
    click("wc-ready")
    assert page.locator(".wc-warning").is_visible()
    click("close")
    assert page.input_value("#customCity") == "Annecy"
    assert view("localStorage.getItem(KEY)") == original
    click("wc-back")
    click("wc-resume")
    assert view("s.id") == "oyonnax" and view("localStorage.getItem(KEY)") == original
    click("new")
    page.set_viewport_size({"width": 390, "height": 844})
    click("wc-custom")
    replacement = fill_club()
    click("wc-ready")
    click("startnew")
    page.reload()
    assert view("[s.id,team().league,team().name,team().color,team().stadium,s.budget]") == [
        replacement, "NAT2A", "RC des Alpes", "#005555", "Stade du Lac", 845
    ]
    assert view("s.line.every(id=>s.players[id].club===s.id)")
    new()
    click("wc-existing")
    page.select_option("#pickleague", "nations")
    assert page.locator('[data-act="choose"]').count() == view("NATIONAL.length")
    choose("select-FRA")
    assert not page.locator(".duo-config").count()
    click("startnew")
    assert view("s.id==='select-FRA' && s.callups.length===36")

    # Une autre personne sur une installation vierge peut importer une partie.
    view("localStorage.clear()")
    page.reload()
    page.set_input_files("#import", {"name": "club.json", "mimeType": "application/json",
                                    "buffer": export.encode()})
    click("loadfile")
    assert view(state) == ["oyonnax", "Lou Martin", 1, 2026, True]
    new()
    click("wc-existing")
    choose("pau")
    page.locator(".duo-config summary").click()
    page.check("#duo-enable")
    page.select_option("#duo-club", "pau")
    click("startnew")
    assert view("s.id") == "oyonnax"
    page.select_option("#duo-club", "clermont")
    click("startnew")
    page.reload()
    assert view("[s.id,s.duo.other.id]") == ["pau", "clermont"]
    assert not errors, errors
    context.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which("chromium"))
        check(browser)
        browser.close()
        print("Accueil, annulation, création, sélection, import et duo validés.")
