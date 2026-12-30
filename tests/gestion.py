"""Après compilation, exécuter avec python3 tests/gestion.py (Playwright et Chromium)."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

GAME = Path(__file__).resolve().parents[1] / "RugbyManager.html"
URL = "http://localhost/RugbyManager.html"


def check(browser):
    context = browser.new_context(viewport={"width": 1366, "height": 856})
    context.route(URL, lambda route: route.fulfill(path=GAME, content_type="text/html"))
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.set_default_timeout(12000)
    page.goto(URL)
    view = page.evaluate

    def click(action, scope=""):
        page.locator(f'{scope} [data-act="{action}"]').first.click()

    view("()=>{s=Sim.create('nantes');go('home')}")
    page.locator('.vm-tab[data-page="recrutement"]').click()
    page.locator('[data-page="effectif"]').first.click()
    assert page.input_value("#ef-pos") == "HK"
    page.select_option("#ef-division", "NAT")
    click("rf-future")
    assert page.input_value("#rf-league") == "NAT"
    assert page.input_value("#rf-pos") == "HK"
    click("close", "#overlay")
    click("ef-jump")
    first = page.locator(".ef-target").first
    target = first.locator('[data-act="deal"]').get_attribute("data-id")
    assert "-16 k€" in first.inner_text()
    click("fin-sim", ".ef-target")
    assert "-16 k€" in page.inner_text("#fn-impact")
    assert page.input_value("#fn-wage") == "156"
    click("close", "#overlay")
    click("watch", ".ef-target")
    page.check("#ef-solvent")
    assert page.locator(".ef-target .negative").count() == 0
    assert target != first.locator('[data-act="deal"]').get_attribute("data-id")
    page.fill("#ef-cost", "0")
    page.press("#ef-cost", "Tab")
    assert view("filter['ef-cost']==='0'")
    click("ef-reset")
    assert page.input_value("#ef-division") == "NAT"
    click("deal", ".ef-target")
    assert "-16 k€" in page.inner_text(".mc-impact")
    page.fill("#pay", "170")
    assert "-30 k€" in page.inner_text(".mc-impact")
    click("close", "#overlay")

    # La simulation peut importer un favori ou chiffrer une hypothèse sans le signer.
    page.locator('#ef-shop [data-page="finance"]').click()
    before = view("[s.budget,Sim.wages(s),s.rng,s.week]")
    click("fin-sim")
    page.select_option("#fn-favorite", target)
    assert "-16 k€" in page.inner_text("#fn-impact")
    for field, amount in [("fee", 30), ("bonus", 3), ("wage", 170)]:
        page.fill("#fn-" + field, str(amount))
    assert page.locator("#fn-monthly tbody tr").count() == 12
    assert "-40 k€" in page.inner_text("#fn-impact")
    click("close", "#overlay")
    assert view("[s.budget,Sim.wages(s),s.rng,s.week]") == before

    # Les prêts et promotions changent la vraie composition sur petit écran.
    page.set_viewport_size({"width": 390, "height": 844})
    view("go('effectif')")
    page.locator('.ef-line[data-id="HK"]').click()
    click("promote", ".ef-member")
    assert "Solde estimé" in page.inner_text("#overlay")
    click("academy-promote-confirm")
    assert view("Effectif.plan(s).missing[1]") == 2
    click("ef-jump")
    page.select_option("#ef-route", "loan")
    click("fin-sim", ".ef-target")
    assert "Prêt jusqu’en juin" in page.inner_text(".fn-plan")
    loan_balance = page.locator("#fn-impact .fn-future b").last.inner_text()
    click("close", "#overlay")
    click("mc-borrow", ".ef-target")
    assert page.locator("#mc-loan b").last.inner_text() == loan_balance
    loan = page.locator("#mc-loan").get_attribute("data-player")
    initial = page.inner_text("#mc-loan")
    page.select_option("#mcShare", "80")
    page.select_option("#mcPeriod", "13")
    assert initial != page.inner_text("#mc-loan")
    expected = page.locator("#mc-loan b").last.inner_text()
    click("mc-contract")
    assert view("id=>s.players[id].club===s.id", loan)
    assert view("cash(Finance.forecast(s).balance)") == expected
    assert view("document.documentElement.scrollWidth <= innerWidth")

    # Une consigne de match n'écrase pas la préférence enregistrée pour le club.
    page.set_viewport_size({"width": 1366, "height": 856})
    view("()=>{s=Sim.create('oyonnax');while(s.week<Sim.next(s).week)Sim.tick(s);go('strategie')}")
    page.locator('[data-act="lu-discipline"][data-id="safe"]').click()
    assert view("s.strategy[s.id].discipline") == "safe"
    view("go('home')")
    click("continue")
    click("continue", "#overlay")
    assert page.locator('[data-act="live-discipline"][data-v="safe"]').get_attribute("aria-pressed") == "true"
    page.locator('[data-act="live-discipline"][data-v="hunt"]').click()
    assert page.locator('[data-act="live-discipline"][data-v="hunt"]').get_attribute("aria-pressed") == "true"
    click("live-finish")
    click("live-exit")
    page.reload()
    assert view("s.strategy[s.id].discipline") == "safe"
    assert not errors, errors
    context.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which("chromium"))
        check(browser)
        browser.close()
    print("Plan d’effectif, finances, promotion, prêt et discipline validés dans Chromium.")
