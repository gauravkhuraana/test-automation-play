// Guided practice challenges shown in the "Practice this" panel of each category.
// Pure data with no imports, so the build script (scripts/static-pages.ts) can
// read it too and put the task list into each page's static HTML.
//
// Every Playwright solution is also run as a real test in tests/challenges.spec.ts.
// Keep the two in step when you change a challenge.

export type Level = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert'

export interface Challenge {
  id: string
  category: 'basic' | 'intermediate' | 'advanced' | 'business' | 'system' | 'complex' | 'buggy'
  title: string
  level: Level
  minutes: number
  task: string
  whyTricky: string
  hints: string[]
  solutions: {
    playwright: string
    selenium: string
    cypress: string
  }
}

const URL = 'https://gauravkhurana.com/test-automation-play'

export const challenges: Challenge[] = [
  // ---------------------------------------------------------------- Basic
  {
    id: 'basic-valid-form',
    category: 'basic',
    title: 'Make the form valid',
    level: 'Beginner',
    minutes: 10,
    task: 'Fill First Name and Email, tick "I agree to Terms & Conditions", then check that Submit Form becomes enabled and the "Form is valid" message appears.',
    whyTricky: 'The checkbox is not an <input type="checkbox">. It is a <button role="checkbox"> with aria-checked, so Selenium\'s is_selected() always returns false. Read aria-checked instead.',
    hints: [
      'Use the data-testid attributes: first-name-input, email-input, terms-checkbox, submit-form, form-valid-message.',
      'Assert the button is disabled before ticking the checkbox, so your test proves the rule rather than just clicking.',
    ],
    solutions: {
      playwright: `await page.goto('${URL}/basic-elements/');
await page.getByTestId('first-name-input').fill('Ada');
await page.getByTestId('email-input').fill('ada@example.com');
await expect(page.getByTestId('submit-form')).toBeDisabled();

await page.getByTestId('terms-checkbox').check(); // works with role="checkbox"
await expect(page.getByTestId('terms-checkbox')).toBeChecked();
await expect(page.getByTestId('submit-form')).toBeEnabled();
await expect(page.getByTestId('form-valid-message')).toBeVisible();`,
      selenium: `driver.get("${URL}/basic-elements/")
by_tid = lambda tid: driver.find_element(By.CSS_SELECTOR, f'[data-testid="{tid}"]')

by_tid("first-name-input").send_keys("Ada")
by_tid("email-input").send_keys("ada@example.com")
assert not by_tid("submit-form").is_enabled()

terms = by_tid("terms-checkbox")
terms.click()
assert terms.get_attribute("aria-checked") == "true"  # not is_selected()
WebDriverWait(driver, 5).until(lambda d: by_tid("submit-form").is_enabled())
assert by_tid("form-valid-message").is_displayed()`,
      cypress: `cy.visit('${URL}/basic-elements/')
cy.get('[data-testid="first-name-input"]').type('Ada')
cy.get('[data-testid="email-input"]').type('ada@example.com')
cy.get('[data-testid="submit-form"]').should('be.disabled')

cy.get('[data-testid="terms-checkbox"]').click()
  .should('have.attr', 'aria-checked', 'true')
cy.get('[data-testid="submit-form"]').should('be.enabled')
cy.get('[data-testid="form-valid-message"]').should('be.visible')`,
    },
  },
  {
    id: 'basic-custom-dropdown',
    category: 'basic',
    title: 'Pick from a custom dropdown',
    level: 'Beginner',
    minutes: 10,
    task: 'Select "India" in the Country dropdown and check the badge reads "Selected: IN".',
    whyTricky: 'This is not a native <select>. Selenium\'s Select class and Playwright\'s selectOption() both fail. You have to open the list and click the option, which is rendered in a separate popup at the end of <body>.',
    hints: [
      'Open the dropdown by clicking data-testid="country-select".',
      'The options have role="option". Find the one whose text is "India".',
    ],
    solutions: {
      playwright: `await page.goto('${URL}/basic-elements/');
await page.getByTestId('country-select').click();
await page.getByRole('option', { name: 'India' }).click();
await expect(page.getByTestId('selected-country')).toHaveText('Selected: IN');`,
      selenium: `driver.get("${URL}/basic-elements/")
driver.find_element(By.CSS_SELECTOR, '[data-testid="country-select"]').click()
WebDriverWait(driver, 5).until(EC.element_to_be_clickable(
    (By.XPATH, '//*[@role="option"][normalize-space()="India"]'))).click()

badge = driver.find_element(By.CSS_SELECTOR, '[data-testid="selected-country"]')
assert badge.text == "Selected: IN"`,
      cypress: `cy.visit('${URL}/basic-elements/')
cy.get('[data-testid="country-select"]').click()
cy.contains('[role="option"]', 'India').click()
cy.get('[data-testid="selected-country"]').should('have.text', 'Selected: IN')`,
    },
  },
  {
    id: 'basic-dynamic-button',
    category: 'basic',
    title: 'Wait for a button that disables itself',
    level: 'Beginner',
    minutes: 5,
    task: 'Click "Dynamic Enable/Disable". It shows "Loading..." and is disabled for about 2 seconds. Wait until it is enabled again with its original text, without using a fixed sleep.',
    whyTricky: 'A sleep(3) passes on your laptop and fails on a slow CI agent. Wait for the state you need, with a timeout, instead.',
    hints: [
      'Assert the intermediate state ("Loading..." and disabled) first, then the final state.',
      'In Selenium, use WebDriverWait with a condition, not time.sleep().',
    ],
    solutions: {
      playwright: `await page.goto('${URL}/basic-elements/');
const button = page.getByTestId('dynamic-button');
await button.click();
await expect(button).toHaveText('Loading...');
await expect(button).toBeDisabled();
await expect(button).toBeEnabled({ timeout: 5000 });
await expect(button).toHaveText('Dynamic Enable/Disable');`,
      selenium: `driver.get("${URL}/basic-elements/")
locator = (By.CSS_SELECTOR, '[data-testid="dynamic-button"]')
driver.find_element(*locator).click()
WebDriverWait(driver, 2).until(EC.text_to_be_present_in_element(locator, "Loading..."))
WebDriverWait(driver, 5).until(EC.element_to_be_clickable(locator))
assert driver.find_element(*locator).text == "Dynamic Enable/Disable"`,
      cypress: `cy.visit('${URL}/basic-elements/')
cy.get('[data-testid="dynamic-button"]').click()
  .should('have.text', 'Loading...').and('be.disabled')
cy.get('[data-testid="dynamic-button"]', { timeout: 5000 })
  .should('be.enabled').and('have.text', 'Dynamic Enable/Disable')`,
    },
  },

  // --------------------------------------------------------- Intermediate
  {
    id: 'intermediate-autocomplete',
    category: 'intermediate',
    title: 'Choose an autocomplete suggestion',
    level: 'Intermediate',
    minutes: 10,
    task: 'Type "play" in Search Framework, click the "Playwright" suggestion and check the result reads "Selected: Playwright".',
    whyTricky: 'Suggestions only exist in the DOM while the input has text and focus, and they disappear 200 ms after the input loses focus. The result also shows "Selected: play" while you type, so an early assertion can pass for the wrong reason.',
    hints: [
      'Scope the click to data-testid="suggestions-dropdown" so you do not match other text on the page.',
      'Assert the exact text after the click, not just that it contains "Play".',
    ],
    solutions: {
      playwright: `await page.goto('${URL}/intermediate-ui/');
await page.getByTestId('autocomplete-input').fill('play');
await page.getByTestId('suggestions-dropdown')
  .getByText('Playwright', { exact: true }).click();
await expect(page.getByTestId('autocomplete-result')).toHaveText('Selected: Playwright');`,
      selenium: `driver.get("${URL}/intermediate-ui/")
driver.find_element(By.CSS_SELECTOR, '[data-testid="autocomplete-input"]').send_keys("play")
WebDriverWait(driver, 5).until(EC.element_to_be_clickable((By.XPATH,
    '//*[@data-testid="suggestions-dropdown"]/div[normalize-space()="Playwright"]'))).click()

result = driver.find_element(By.CSS_SELECTOR, '[data-testid="autocomplete-result"]')
assert result.text == "Selected: Playwright"`,
      cypress: `cy.visit('${URL}/intermediate-ui/')
cy.get('[data-testid="autocomplete-input"]').type('play')
cy.get('[data-testid="suggestions-dropdown"]').contains('Playwright').click()
cy.get('[data-testid="autocomplete-result"]').should('have.text', 'Selected: Playwright')`,
    },
  },
  {
    id: 'intermediate-file-upload',
    category: 'intermediate',
    title: 'Upload through a hidden file input',
    level: 'Intermediate',
    minutes: 10,
    task: 'Upload a text file and wait until the status reads "100% uploaded".',
    whyTricky: 'Clicking "Choose File" opens the operating system\'s file dialog, which browser automation cannot control. The real <input type="file"> is hidden (display: none), so you set the file on that element directly.',
    hints: [
      'Target data-testid="file-input", not the visible button.',
      'Selenium refuses to type into a hidden element. Make it visible with a small script first.',
      'The progress takes about 2 seconds, so wait for the final text.',
    ],
    solutions: {
      playwright: `await page.goto('${URL}/intermediate-ui/');
await page.getByTestId('file-input').setInputFiles({
  name: 'notes.txt',
  mimeType: 'text/plain',
  buffer: Buffer.from('hello from automation'),
});
await expect(page.getByTestId('upload-status')).toHaveText('100% uploaded', { timeout: 5000 });`,
      selenium: `import os
driver.get("${URL}/intermediate-ui/")
file_input = driver.find_element(By.CSS_SELECTOR, '[data-testid="file-input"]')
driver.execute_script("arguments[0].classList.remove('hidden')", file_input)
file_input.send_keys(os.path.abspath("notes.txt"))  # must be an absolute path

WebDriverWait(driver, 5).until(EC.text_to_be_present_in_element(
    (By.CSS_SELECTOR, '[data-testid="upload-status"]'), "100% uploaded"))`,
      cypress: `cy.visit('${URL}/intermediate-ui/')
cy.get('[data-testid="file-input"]').selectFile(
  { contents: Cypress.Buffer.from('hello from automation'), fileName: 'notes.txt' },
  { force: true } // the input is hidden
)
cy.get('[data-testid="upload-status"]', { timeout: 5000 }).should('have.text', '100% uploaded')`,
    },
  },
  {
    id: 'intermediate-drag-drop',
    category: 'intermediate',
    title: 'HTML5 drag and drop',
    level: 'Intermediate',
    minutes: 15,
    task: 'Drag "Item 1" into the Drop Zone and check it appears there.',
    whyTricky: 'The page uses native HTML5 drag events (dragstart, dragover, drop). Selenium\'s ActionChains.drag_and_drop moves the mouse but does not fire those events, so nothing happens. Playwright handles it; in Selenium and Cypress you dispatch the events yourself.',
    hints: [
      'Source: data-testid="drag-item-item-1". Target: data-testid="drop-zone".',
      'After the drop, data-testid="dropped-item-item-1" appears inside the zone.',
      'For Selenium and Cypress, create one DataTransfer object and pass it to every event.',
    ],
    solutions: {
      playwright: `await page.goto('${URL}/intermediate-ui/');
await page.getByTestId('drag-item-item-1').dragTo(page.getByTestId('drop-zone'));
await expect(page.getByTestId('dropped-item-item-1')).toBeVisible();`,
      selenium: `driver.get("${URL}/intermediate-ui/")
src = driver.find_element(By.CSS_SELECTOR, '[data-testid="drag-item-item-1"]')
dst = driver.find_element(By.CSS_SELECTOR, '[data-testid="drop-zone"]')
driver.execute_script("""
  const [src, dst] = arguments;
  const dt = new DataTransfer();
  src.dispatchEvent(new DragEvent('dragstart', { dataTransfer: dt, bubbles: true }));
  dst.dispatchEvent(new DragEvent('dragover',  { dataTransfer: dt, bubbles: true }));
  dst.dispatchEvent(new DragEvent('drop',      { dataTransfer: dt, bubbles: true }));
""", src, dst)
WebDriverWait(driver, 5).until(EC.visibility_of_element_located(
    (By.CSS_SELECTOR, '[data-testid="dropped-item-item-1"]')))`,
      cypress: `cy.visit('${URL}/intermediate-ui/')
const dataTransfer = new DataTransfer()
cy.get('[data-testid="drag-item-item-1"]').trigger('dragstart', { dataTransfer })
cy.get('[data-testid="drop-zone"]')
  .trigger('dragover', { dataTransfer })
  .trigger('drop', { dataTransfer })
cy.get('[data-testid="dropped-item-item-1"]').should('be.visible')`,
    },
  },

  // ------------------------------------------------------------- Advanced
  {
    id: 'advanced-nested-iframe',
    category: 'advanced',
    title: 'Read text inside nested iframes',
    level: 'Advanced',
    minutes: 15,
    task: 'Click the "iFrame Button" inside the single iframe, then read the text "Nested Content" from the iframe inside the nested iframe.',
    whyTricky: 'Each iframe is a separate document. Selenium must switch into every level and back out again. These frames load from data: URLs, so they count as cross-origin: Cypress cannot look inside them at all.',
    hints: [
      'Outer frames: data-testid="single-iframe" and data-testid="nested-iframe". The inner frame is the only <iframe> inside the nested one.',
      'In Selenium, always switch_to.default_content() when you are done.',
    ],
    solutions: {
      playwright: `await page.goto('${URL}/advanced-features/');
const single = page.frameLocator('[data-testid="single-iframe"]');
await single.locator('#iframe-button').click();

const inner = page.frameLocator('[data-testid="nested-iframe"]').frameLocator('iframe');
await expect(inner.getByText('Nested Content')).toBeVisible();`,
      selenium: `driver.get("${URL}/advanced-features/")
driver.switch_to.frame(driver.find_element(By.CSS_SELECTOR, '[data-testid="single-iframe"]'))
driver.find_element(By.ID, "iframe-button").click()
driver.switch_to.default_content()

driver.switch_to.frame(driver.find_element(By.CSS_SELECTOR, '[data-testid="nested-iframe"]'))
driver.switch_to.frame(driver.find_element(By.TAG_NAME, "iframe"))
assert "Nested Content" in driver.find_element(By.TAG_NAME, "body").text
driver.switch_to.default_content()`,
      cypress: `// Cypress cannot read into cross-origin iframes, and data: URL frames are
// cross-origin. The best you can do here is check the frame and its source.
cy.visit('${URL}/advanced-features/')
cy.get('[data-testid="nested-iframe"]')
  .should('be.visible')
  .and('have.attr', 'src').and('include', 'Nested')
// For same-origin frames you would use:
// cy.get('iframe').its('0.contentDocument.body').should('not.be.empty')`,
    },
  },
  {
    id: 'advanced-shadow-dom',
    category: 'advanced',
    title: 'Click a button inside Shadow DOM',
    level: 'Advanced',
    minutes: 10,
    task: 'Click "Create Shadow DOM", then check the text "This is inside Shadow DOM" and click the "Shadow Button" inside the shadow root.',
    whyTricky: 'document.querySelector and XPath stop at the shadow boundary, so a normal locator finds nothing. Playwright\'s CSS and text locators pierce open shadow roots automatically. Selenium 4 and Cypress need an explicit step into the shadow root.',
    hints: [
      'The shadow host is data-testid="shadow-host". The button inside has id="shadow-button".',
      'XPath never crosses into Shadow DOM. Use CSS selectors.',
    ],
    solutions: {
      playwright: `await page.goto('${URL}/advanced-features/');
await page.getByTestId('create-shadow-dom').click();
const host = page.getByTestId('shadow-host');
await expect(host.getByText('This is inside Shadow DOM')).toBeVisible();
await host.locator('#shadow-button').click();`,
      selenium: `driver.get("${URL}/advanced-features/")
driver.find_element(By.CSS_SELECTOR, '[data-testid="create-shadow-dom"]').click()
host = driver.find_element(By.CSS_SELECTOR, '[data-testid="shadow-host"]')
root = host.shadow_root  # Selenium 4+; only CSS selectors work inside it
assert "This is inside Shadow DOM" in root.find_element(By.CSS_SELECTOR, ".shadow-content").text
root.find_element(By.CSS_SELECTOR, "#shadow-button").click()`,
      cypress: `cy.visit('${URL}/advanced-features/')
cy.get('[data-testid="create-shadow-dom"]').click()
cy.get('[data-testid="shadow-host"]').shadow()
  .find('.shadow-content').should('contain.text', 'This is inside Shadow DOM')
cy.get('[data-testid="shadow-host"]').shadow().find('#shadow-button').click()`,
    },
  },
  {
    id: 'advanced-dialogs',
    category: 'advanced',
    title: 'Handle prompt and confirm dialogs',
    level: 'Advanced',
    minutes: 10,
    task: 'Answer the prompt with "Ada" and check the toast "Prompt result: Ada". Then cancel the confirm dialog and check the toast "Confirm result: false".',
    whyTricky: 'Native dialogs block the page. Playwright dismisses them automatically unless you register a handler before the click. Selenium must switch to the alert. Cypress auto-accepts confirm() and needs a stub for prompt().',
    hints: [
      'Register the dialog handler before you click the button.',
      'Buttons: data-testid="show-prompt" and data-testid="show-confirm".',
    ],
    solutions: {
      playwright: `await page.goto('${URL}/advanced-features/');
page.once('dialog', dialog => dialog.accept('Ada'));
await page.getByTestId('show-prompt').click();
await expect(page.getByText('Prompt result: Ada')).toBeVisible();

page.once('dialog', dialog => dialog.dismiss());
await page.getByTestId('show-confirm').click();
await expect(page.getByText('Confirm result: false')).toBeVisible();`,
      selenium: `driver.get("${URL}/advanced-features/")
driver.find_element(By.CSS_SELECTOR, '[data-testid="show-prompt"]').click()
alert = WebDriverWait(driver, 5).until(EC.alert_is_present())
alert.send_keys("Ada")
alert.accept()
WebDriverWait(driver, 5).until(EC.presence_of_element_located(
    (By.XPATH, '//*[contains(text(), "Prompt result: Ada")]')))

driver.find_element(By.CSS_SELECTOR, '[data-testid="show-confirm"]').click()
WebDriverWait(driver, 5).until(EC.alert_is_present()).dismiss()
WebDriverWait(driver, 5).until(EC.presence_of_element_located(
    (By.XPATH, '//*[contains(text(), "Confirm result: false")]')))`,
      cypress: `cy.visit('${URL}/advanced-features/', {
  onBeforeLoad(win) { cy.stub(win, 'prompt').returns('Ada') },
})
cy.get('[data-testid="show-prompt"]').click()
cy.contains('Prompt result: Ada').should('be.visible')

cy.on('window:confirm', () => false) // returning false clicks Cancel
cy.get('[data-testid="show-confirm"]').click()
cy.contains('Confirm result: false').should('be.visible')`,
    },
  },
  {
    id: 'advanced-new-tab',
    category: 'advanced',
    title: 'Work in a new tab',
    level: 'Advanced',
    minutes: 10,
    task: 'Click "Open Tab with Input", type into the input on the new tab, check its heading reads "Tab Content", then close it and return to the original page.',
    whyTricky: 'Your test keeps pointing at the original tab until you switch. Cypress runs inside a single tab and cannot follow new ones, so there you check that window.open was called instead.',
    hints: [
      'In Playwright, start waiting for the new page before you click.',
      'In Selenium, remember the original window handle so you can switch back.',
    ],
    solutions: {
      playwright: `await page.goto('${URL}/advanced-features/');
const [tab] = await Promise.all([
  page.context().waitForEvent('page'),
  page.getByTestId('open-tab-with-input').click(),
]);
await tab.locator('#tab-input').fill('hello from automation');
await expect(tab.locator('h1')).toHaveText('Tab Content');
await tab.close();
await expect(page.getByTestId('open-tab-with-input')).toBeVisible();`,
      selenium: `driver.get("${URL}/advanced-features/")
original = driver.current_window_handle
driver.find_element(By.CSS_SELECTOR, '[data-testid="open-tab-with-input"]').click()
WebDriverWait(driver, 5).until(EC.number_of_windows_to_be(2))
new_tab = [h for h in driver.window_handles if h != original][0]
driver.switch_to.window(new_tab)

driver.find_element(By.ID, "tab-input").send_keys("hello from automation")
assert driver.find_element(By.TAG_NAME, "h1").text == "Tab Content"
driver.close()
driver.switch_to.window(original)`,
      cypress: `// Cypress cannot drive a second tab. Assert the app tried to open one.
cy.visit('${URL}/advanced-features/', {
  onBeforeLoad(win) { cy.stub(win, 'open').as('open').returns(null) },
})
cy.get('[data-testid="open-tab-with-input"]').click()
cy.get('@open').should('have.been.calledWith', '', '_blank')`,
    },
  },
  {
    id: 'advanced-dynamic-id',
    category: 'advanced',
    title: 'Locate an element whose ID keeps changing',
    level: 'Intermediate',
    minutes: 5,
    task: 'Read the current ID of "Element with Dynamic ID", click "Regenerate ID", and check the same element now has a different ID that still matches element-<number>.',
    whyTricky: 'A locator recorded as #element-1734567890 works once and then breaks. Locate by something stable (data-testid, role, label or text) and treat the ID as data you assert on.',
    hints: [
      'The element is data-testid="dynamic-id-element".',
      'Use a regular expression for the new ID.',
    ],
    solutions: {
      playwright: `await page.goto('${URL}/advanced-features/');
const element = page.getByTestId('dynamic-id-element');
const before = await element.getAttribute('id');
await page.getByTestId('regenerate-id').click();
await expect(element).not.toHaveAttribute('id', before!);
await expect(element).toHaveAttribute('id', /^element-\\d+$/);`,
      selenium: `import re
driver.get("${URL}/advanced-features/")
locator = (By.CSS_SELECTOR, '[data-testid="dynamic-id-element"]')
before = driver.find_element(*locator).get_attribute("id")
driver.find_element(By.CSS_SELECTOR, '[data-testid="regenerate-id"]').click()
WebDriverWait(driver, 5).until(lambda d: d.find_element(*locator).get_attribute("id") != before)
assert re.fullmatch(r"element-\\d+", driver.find_element(*locator).get_attribute("id"))`,
      cypress: `cy.visit('${URL}/advanced-features/')
cy.get('[data-testid="dynamic-id-element"]').invoke('attr', 'id').then(before => {
  cy.get('[data-testid="regenerate-id"]').click()
  cy.get('[data-testid="dynamic-id-element"]')
    .should('not.have.attr', 'id', before)
    .invoke('attr', 'id').should('match', /^element-\\d+$/)
})`,
    },
  },

  // ------------------------------------------------------------- Business
  {
    id: 'business-login-cart',
    category: 'business',
    title: 'Log in and add to cart',
    level: 'Intermediate',
    minutes: 15,
    task: 'Log in as admin / password, check the welcome message, add "Selenium Grid Setup" to the cart and check the cart count is 1.',
    whyTricky: 'Adding to the cart only works after login. A test that skips the login step sees an error toast and an empty cart, which is a good reminder to set up state explicitly.',
    hints: [
      'Fields: login-username, login-password, login-button. Welcome text: user-welcome.',
      'Products have IDs: add-to-cart-1 is "Selenium Grid Setup".',
    ],
    solutions: {
      playwright: `await page.goto('${URL}/business-flows/');
await page.getByTestId('login-username').fill('admin');
await page.getByTestId('login-password').fill('password');
await page.getByTestId('login-button').click();
await expect(page.getByTestId('user-welcome')).toHaveText('Welcome, Admin User!');

await page.getByTestId('add-to-cart-1').click();
await expect(page.getByTestId('cart-count')).toHaveText('1');`,
      selenium: `driver.get("${URL}/business-flows/")
by_tid = lambda tid: driver.find_element(By.CSS_SELECTOR, f'[data-testid="{tid}"]')
by_tid("login-username").send_keys("admin")
by_tid("login-password").send_keys("password")
by_tid("login-button").click()
WebDriverWait(driver, 5).until(EC.text_to_be_present_in_element(
    (By.CSS_SELECTOR, '[data-testid="user-welcome"]'), "Welcome, Admin User!"))

by_tid("add-to-cart-1").click()
WebDriverWait(driver, 5).until(EC.text_to_be_present_in_element(
    (By.CSS_SELECTOR, '[data-testid="cart-count"]'), "1"))`,
      cypress: `cy.visit('${URL}/business-flows/')
cy.get('[data-testid="login-username"]').type('admin')
cy.get('[data-testid="login-password"]').type('password')
cy.get('[data-testid="login-button"]').click()
cy.get('[data-testid="user-welcome"]').should('have.text', 'Welcome, Admin User!')

cy.get('[data-testid="add-to-cart-1"]').click()
cy.get('[data-testid="cart-count"]').should('have.text', '1')`,
    },
  },
  {
    id: 'business-wrong-password',
    category: 'business',
    title: 'Check the error for a wrong password',
    level: 'Beginner',
    minutes: 5,
    task: 'Try to log in as admin with a wrong password. Check the error toast "Invalid credentials. Try admin/password" appears and no welcome message is shown.',
    whyTricky: 'Negative tests need two assertions: that the error is shown and that the success state is not. Toasts also disappear after a few seconds, so assert on them straight away.',
    hints: [
      'Assert the error text, then assert user-welcome has a count of 0 or is not visible.',
    ],
    solutions: {
      playwright: `await page.goto('${URL}/business-flows/');
await page.getByTestId('login-username').fill('admin');
await page.getByTestId('login-password').fill('wrong');
await page.getByTestId('login-button').click();
await expect(page.getByText('Invalid credentials. Try admin/password')).toBeVisible();
await expect(page.getByTestId('user-welcome')).toHaveCount(0);`,
      selenium: `driver.get("${URL}/business-flows/")
driver.find_element(By.CSS_SELECTOR, '[data-testid="login-username"]').send_keys("admin")
driver.find_element(By.CSS_SELECTOR, '[data-testid="login-password"]').send_keys("wrong")
driver.find_element(By.CSS_SELECTOR, '[data-testid="login-button"]').click()
WebDriverWait(driver, 5).until(EC.visibility_of_element_located(
    (By.XPATH, '//*[text()="Invalid credentials. Try admin/password"]')))
assert not driver.find_elements(By.CSS_SELECTOR, '[data-testid="user-welcome"]')`,
      cypress: `cy.visit('${URL}/business-flows/')
cy.get('[data-testid="login-username"]').type('admin')
cy.get('[data-testid="login-password"]').type('wrong')
cy.get('[data-testid="login-button"]').click()
cy.contains('Invalid credentials. Try admin/password').should('be.visible')
cy.get('[data-testid="user-welcome"]').should('not.exist')`,
    },
  },

  // --------------------------------------------------------------- System
  {
    id: 'system-geolocation',
    category: 'system',
    title: 'Fake the browser location',
    level: 'Advanced',
    minutes: 15,
    task: 'Make the browser report London (51.5074, -0.1278), click "Request Real Location" and check the page shows Latitude 51.507400 and Longitude -0.127800.',
    whyTricky: 'The real location needs a permission prompt and gives a different answer on every machine. Tests should grant the permission and set a fixed position before the page asks.',
    hints: [
      'Playwright: grant the geolocation permission and set the position on the browser context.',
      'Selenium with Chrome: use the DevTools commands Browser.grantPermissions and Emulation.setGeolocationOverride.',
      'Cypress: replace navigator.geolocation.getCurrentPosition before the page loads.',
    ],
    solutions: {
      playwright: `await page.context().grantPermissions(['geolocation']);
await page.context().setGeolocation({ latitude: 51.5074, longitude: -0.1278 });
await page.goto('${URL}/system-features/');
await page.getByTestId('request-location').click();
await expect(page.getByTestId('location-display')).toContainText('51.507400');
await expect(page.getByTestId('location-display')).toContainText('-0.127800');`,
      selenium: `# Chrome / Edge only: uses the DevTools protocol
driver.execute_cdp_cmd("Browser.grantPermissions", {
    "origin": "https://gauravkhurana.com", "permissions": ["geolocation"]})
driver.execute_cdp_cmd("Emulation.setGeolocationOverride", {
    "latitude": 51.5074, "longitude": -0.1278, "accuracy": 1})
driver.get("${URL}/system-features/")
driver.find_element(By.CSS_SELECTOR, '[data-testid="request-location"]').click()
WebDriverWait(driver, 5).until(EC.text_to_be_present_in_element(
    (By.CSS_SELECTOR, '[data-testid="location-display"]'), "51.507400"))`,
      cypress: `cy.visit('${URL}/system-features/', {
  onBeforeLoad(win) {
    cy.stub(win.navigator.geolocation, 'getCurrentPosition').callsFake(success =>
      success({ coords: { latitude: 51.5074, longitude: -0.1278 } }))
  },
})
cy.get('[data-testid="request-location"]').click()
cy.get('[data-testid="location-display"]')
  .should('contain.text', '51.507400').and('contain.text', '-0.127800')`,
    },
  },
  {
    id: 'system-local-storage',
    category: 'system',
    title: 'Check localStorage survives a reload',
    level: 'Intermediate',
    minutes: 10,
    task: 'Click "Set Local Data", read the "test-data" key from localStorage, check the page shows the same value, reload, and check it is still shown.',
    whyTricky: 'What the UI shows and what the browser stored can drift apart. Read storage directly with a script, and remember each test should start with clean storage.',
    hints: [
      'Use page.evaluate / execute_script / cy.window() to read localStorage.getItem("test-data").',
      'The value contains the current time, so compare against what you read rather than a fixed string.',
    ],
    solutions: {
      playwright: `await page.goto('${URL}/system-features/');
await page.getByTestId('set-local-storage').click();
const stored = await page.evaluate(() => localStorage.getItem('test-data'));
expect(stored).toContain('Local data set at');
await expect(page.getByTestId('local-storage-data')).toHaveText(stored!);

await page.reload();
await expect(page.getByTestId('local-storage-data')).toHaveText(stored!);`,
      selenium: `driver.get("${URL}/system-features/")
driver.find_element(By.CSS_SELECTOR, '[data-testid="set-local-storage"]').click()
stored = driver.execute_script("return localStorage.getItem('test-data')")
assert stored.startswith("Local data set at")

shown = lambda: driver.find_element(By.CSS_SELECTOR, '[data-testid="local-storage-data"]').text
assert shown() == stored
driver.refresh()
WebDriverWait(driver, 5).until(lambda d: shown() == stored)`,
      cypress: `cy.visit('${URL}/system-features/')
cy.get('[data-testid="set-local-storage"]').click()
cy.window().then(win => {
  const stored = win.localStorage.getItem('test-data')
  expect(stored).to.contain('Local data set at')
  cy.get('[data-testid="local-storage-data"]').should('have.text', stored)
  cy.reload()
  cy.get('[data-testid="local-storage-data"]').should('have.text', stored)
})`,
    },
  },

  // -------------------------------------------------------------- Complex
  {
    id: 'complex-api-list',
    category: 'complex',
    title: 'Wait for API-loaded items with unpredictable IDs',
    level: 'Advanced',
    minutes: 10,
    task: 'Click "Load API Data", wait for the loading skeletons to go, and check exactly 5 items appear, the first one titled "API Item 1".',
    whyTricky: 'Each item\'s data-testid includes a timestamp (api-item-1734567890-0), so you cannot hard-code it. Match on the prefix instead. The data also arrives after a 2-second delay.',
    hints: [
      'CSS attribute "starts with": [data-testid^="api-item-"].',
      'Assert the count, which waits, rather than reading the count once.',
    ],
    solutions: {
      playwright: `await page.goto('${URL}/complex-scenarios/');
await page.getByTestId('load-api-data').click();
const items = page.locator('[data-testid^="api-item-"]');
await expect(items).toHaveCount(5);
await expect(items.first()).toContainText('API Item 1');`,
      selenium: `driver.get("${URL}/complex-scenarios/")
driver.find_element(By.CSS_SELECTOR, '[data-testid="load-api-data"]').click()
items = WebDriverWait(driver, 5).until(
    lambda d: (els := d.find_elements(By.CSS_SELECTOR, '[data-testid^="api-item-"]')) and len(els) == 5 and els)
assert "API Item 1" in items[0].text`,
      cypress: `cy.visit('${URL}/complex-scenarios/')
cy.get('[data-testid="load-api-data"]').click()
cy.get('[data-testid^="api-item-"]').should('have.length', 5)
  .first().should('contain.text', 'API Item 1')`,
    },
  },
  {
    id: 'complex-retry',
    category: 'complex',
    title: 'Retry a flaky operation until it succeeds',
    level: 'Expert',
    minutes: 20,
    task: '"Try Operation" succeeds only 60% of the time and takes 2 seconds. Write a loop that tries up to 10 times and stops as soon as the status reads "success".',
    whyTricky: 'You must wait for each attempt to finish before reading its result. Reading the status too early returns the previous attempt\'s value. The attempt counter tells you which attempt you are looking at.',
    hints: [
      'After clicking, wait until data-testid="retry-count" reads "Attempts: N", then until the status is no longer "retrying".',
      'Keep retries in the test for practice only. In a real suite, fix or isolate the flaky dependency instead.',
    ],
    solutions: {
      playwright: `await page.goto('${URL}/complex-scenarios/');
const status = page.getByTestId('retry-status');
for (let attempt = 1; attempt <= 10; attempt++) {
  await page.getByTestId('retry-button').click();
  await expect(page.getByTestId('retry-count')).toHaveText(\`Attempts: \${attempt}\`);
  await expect(status).not.toHaveText('retrying', { timeout: 5000 });
  if ((await status.textContent()) === 'success') break;
}
await expect(status).toHaveText('success');`,
      selenium: `driver.get("${URL}/complex-scenarios/")
status = lambda: driver.find_element(By.CSS_SELECTOR, '[data-testid="retry-status"]').text
count = lambda: driver.find_element(By.CSS_SELECTOR, '[data-testid="retry-count"]').text
for attempt in range(1, 11):
    driver.find_element(By.CSS_SELECTOR, '[data-testid="retry-button"]').click()
    WebDriverWait(driver, 2).until(lambda d: count() == f"Attempts: {attempt}")
    WebDriverWait(driver, 5).until(lambda d: status() != "retrying")
    if status() == "success":
        break
assert status() == "success"`,
      cypress: `// Cypress commands are queued, so retry with a recursive function.
const attempt = n => {
  cy.get('[data-testid="retry-button"]').click()
  cy.get('[data-testid="retry-count"]').should('have.text', \`Attempts: \${n}\`)
  cy.get('[data-testid="retry-status"]', { timeout: 5000 })
    .should('not.have.text', 'retrying')
    .invoke('text').then(text => {
      if (text !== 'success' && n < 10) attempt(n + 1)
    })
}
cy.visit('${URL}/complex-scenarios/')
attempt(1)
cy.get('[data-testid="retry-status"]').should('have.text', 'success')`,
    },
  },

  // ---------------------------------------------------------------- Buggy
  {
    id: 'buggy-stale-element',
    category: 'buggy',
    title: 'Recover from a stale element',
    level: 'Intermediate',
    minutes: 10,
    task: 'Type into the input, click "Submit (Causes Detachment)", wait for the form to come back, and type into the input again.',
    whyTricky: 'Submitting removes the form and renders a new one. In Selenium, the WebElement you found earlier now points at a removed node and throws StaleElementReferenceException. Find the element again after the page changes.',
    hints: [
      'Wait for the toast "Element was detached and re-attached!" before touching the input again.',
      'The new input is empty: it is a different element.',
      'Playwright locators look the element up again on every action, so they never go stale.',
    ],
    solutions: {
      playwright: `await page.goto('${URL}/buggy-page/');
const input = page.getByTestId('detached-input'); // a locator, not an element
await input.fill('first try');
await page.getByTestId('detach-submit').click();
await expect(page.getByText('Element was detached and re-attached!')).toBeVisible();
await expect(input).toHaveValue('');
await input.fill('second try');
await expect(input).toHaveValue('second try');`,
      selenium: `from selenium.common.exceptions import StaleElementReferenceException
driver.get("${URL}/buggy-page/")
locator = (By.CSS_SELECTOR, '[data-testid="detached-input"]')
old_input = driver.find_element(*locator)
old_input.send_keys("first try")
driver.find_element(By.CSS_SELECTOR, '[data-testid="detach-submit"]').click()

WebDriverWait(driver, 5).until(EC.staleness_of(old_input))
new_input = WebDriverWait(driver, 5).until(EC.visibility_of_element_located(locator))
new_input.send_keys("second try")  # old_input.send_keys() would raise StaleElementReferenceException`,
      cypress: `cy.visit('${URL}/buggy-page/')
cy.get('[data-testid="detached-input"]').type('first try')
cy.get('[data-testid="detach-submit"]').click()
cy.contains('Element was detached and re-attached!').should('be.visible')
// Query again rather than reusing an old jQuery element:
cy.get('[data-testid="detached-input"]').should('have.value', '').type('second try')`,
    },
  },
  {
    id: 'buggy-delayed-overlay',
    category: 'buggy',
    title: 'Wait out a delayed element and an overlay',
    level: 'Intermediate',
    minutes: 10,
    task: 'Wait for "Element Loaded!" (it appears about 3 seconds after the page loads). Then click "Click Me (Shows Overlay)", wait for the overlay to go, and check the success toast.',
    whyTricky: 'A click that lands while the overlay is showing hits the overlay, not the button, and some tools report "element click intercepted". Wait for the button to be enabled again instead of clicking blindly.',
    hints: [
      'Delayed element: data-testid="delayed-element". Overlay button: data-testid="overlay-button".',
      'The button is disabled while the overlay shows. Wait until it is enabled.',
    ],
    solutions: {
      playwright: `await page.goto('${URL}/buggy-page/');
await expect(page.getByTestId('delayed-element')).toBeVisible({ timeout: 10000 });

const button = page.getByTestId('overlay-button');
await button.click();
await expect(page.getByText('Overlay blocking element...')).toBeVisible();
await expect(page.getByText('You clicked through the overlay!')).toBeVisible({ timeout: 5000 });
await expect(button).toBeEnabled();`,
      selenium: `driver.get("${URL}/buggy-page/")
WebDriverWait(driver, 10).until(EC.visibility_of_element_located(
    (By.CSS_SELECTOR, '[data-testid="delayed-element"]')))

driver.find_element(By.CSS_SELECTOR, '[data-testid="overlay-button"]').click()
WebDriverWait(driver, 5).until(EC.invisibility_of_element_located(
    (By.XPATH, '//*[text()="Overlay blocking element..."]')))
WebDriverWait(driver, 5).until(EC.element_to_be_clickable(
    (By.CSS_SELECTOR, '[data-testid="overlay-button"]')))`,
      cypress: `cy.visit('${URL}/buggy-page/')
cy.get('[data-testid="delayed-element"]', { timeout: 10000 }).should('be.visible')
cy.get('[data-testid="overlay-button"]').click()
cy.contains('Overlay blocking element...').should('be.visible')
cy.contains('You clicked through the overlay!', { timeout: 5000 }).should('be.visible')
cy.get('[data-testid="overlay-button"]').should('be.enabled')`,
    },
  },
  {
    id: 'buggy-label-locator',
    category: 'buggy',
    title: 'Find an input without its ID',
    level: 'Beginner',
    minutes: 5,
    task: 'The Username input gets a random ID on every load and has no data-testid. Type "ada" into it using its label.',
    whyTricky: 'Recorded locators often use the ID, which breaks on the next load. The label text is stable and is how a real user finds the field.',
    hints: [
      'The label reads "Username (ID changes each load)" and is linked to the input with the for attribute.',
      'Selenium has no getByLabel: find the label, read its "for" attribute, then find the input by that ID.',
    ],
    solutions: {
      playwright: `await page.goto('${URL}/buggy-page/');
const username = page.getByLabel('Username (ID changes each load)');
await username.fill('ada');
await expect(username).toHaveValue('ada');`,
      selenium: `driver.get("${URL}/buggy-page/")
label = driver.find_element(By.XPATH, '//label[normalize-space()="Username (ID changes each load)"]')
username = driver.find_element(By.ID, label.get_attribute("for"))
username.send_keys("ada")
assert username.get_attribute("value") == "ada"`,
      cypress: `cy.visit('${URL}/buggy-page/')
cy.contains('label', 'Username (ID changes each load)').invoke('attr', 'for').then(id => {
  cy.get(\`[id="\${id}"]\`).type('ada').should('have.value', 'ada')
})`,
    },
  },
]

export function challengesFor(category: Challenge['category']): Challenge[] {
  return challenges.filter(c => c.category === category)
}
