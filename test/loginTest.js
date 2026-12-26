const assert = require("assert");
const { Builder, By, until } = require("selenium-webdriver");
const chrome = require("selenium-webdriver/chrome");

const URL = "https://belajar-bareng.onrender.com/";
const USERNAME = "belajarbareng";
const PASSWORD = "belajarbareng";
const USERNAME_INPUT = By.css('[data-testid="username-input"]');
const PASSWORD_INPUT = By.css('input[type="password"]');
const LOGIN_BUTTON = By.css('[data-testid="login-button"]');
const ERROR_MESSAGE = By.xpath("//*[contains(text(),'Invalid username or password')]");

describe("Login Belajar Bareng", function () {
  let driver;
  before(async () => {
    const options = new chrome.Options().excludeSwitches("enable-logging");
    options.addArguments("--window-size=1366,768");
    if (process.env.HEADLESS === "true") options.addArguments("--headless=new");

    driver = await new Builder()
      .forBrowser("chrome")
      .setChromeOptions(options)
      .build();
  });
  beforeEach(async () => {
    await driver.get(URL);
    await driver.wait(until.elementLocated(USERNAME_INPUT), 60000);
  });

  afterEach(async () => {
    await driver.manage().deleteAllCookies();
    await driver.executeScript("localStorage.clear(); sessionStorage.clear();");
  });

  after(async () => {
    if (driver) await driver.quit();
  });

  async function login(username, password) {
    await driver.findElement(USERNAME_INPUT).sendKeys(username);
    await driver.findElement(PASSWORD_INPUT).sendKeys(password);
    await driver.findElement(LOGIN_BUTTON).click();
  }

  async function assertErrorMuncul() {
    const pesan = await driver.wait(until.elementLocated(ERROR_MESSAGE), 30000);
    await driver.wait(until.elementIsVisible(pesan), 10000);
    assert.strictEqual(await pesan.isDisplayed(), true);
  }

  async function assertTetapDiHalamanLogin() {
    await driver.sleep(2000);
    const inputs = await driver.findElements(USERNAME_INPUT);
    assert.strictEqual(inputs.length, 1);
  }

    it("[Sanity] berhasil login dengan data valid", async () => {
    await login(USERNAME, PASSWORD);

    const judul = await driver.wait(
      until.elementLocated(By.xpath("//*[contains(text(),'List Users')]")),
      30000
    );
    await driver.wait(until.elementIsVisible(judul), 10000);
    assert.strictEqual(await judul.isDisplayed(), true);

    await driver.sleep(3000);
  });

  it("[Regression] gagal login dengan password salah", async () => {
    await login(USERNAME, "passwordsalah");
    await assertErrorMuncul();
  });

  it("[Regression] gagal login dengan username salah", async () => {
    await login("usersalah", PASSWORD);
    await assertErrorMuncul();
  });

  it("[Regression] gagal login dengan username kosong", async () => {
    await login("", PASSWORD);
    await assertTetapDiHalamanLogin();
  });

  it("[Regression] gagal login dengan password kosong", async () => {
    await login(USERNAME, "");
    await assertTetapDiHalamanLogin();
  });

  it("[Regression] gagal login dengan username dan password kosong", async () => {
    await login("", "");
    await assertTetapDiHalamanLogin();
  });
});