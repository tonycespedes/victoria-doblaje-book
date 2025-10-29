from playwright.sync_api import sync_playwright
import os

def run():
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()
        # Correct the file path to be absolute
        file_path = "file://" + os.path.abspath("index.html")
        page.goto(file_path)
        page.wait_for_selector(".role-card", timeout=5000)
        page.screenshot(path="jules-scratch/verification/verification.png")
        browser.close()

run()
