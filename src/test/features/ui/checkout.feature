@ui
Feature: Logging in and buying on Sauce Demo
  As a shopper
  I want to log in and buy products
  So that I receive the items I chose

  @smoke @positive @allure.label.epic:Checkout_UI @allure.label.severity:critical @allure.label.owner:QE
  Scenario: A standard user buys a single item
    Given I am logged in as "standard_user"
    When I add "Sauce Labs Backpack" to the cart
    Then the cart badge should show 1
    When I check out with first name "Test" last name "User" and postcode "TE1 1ST"
    Then the item total should equal the sum of the item prices
    And the order total should equal the item total plus tax
    When I finish the order
    Then I should see the order confirmation "Thank you for your order!"
    And the cart should be empty

  @negative @allure.label.epic:Checkout_UI @allure.label.severity:critical @allure.label.owner:QE
  Scenario: Checkout is blocked when the postcode is missing
    Given I am logged in as "standard_user"
    And I have "Sauce Labs Backpack" in my cart
    When I check out with first name "Test" last name "User" and postcode ""
    Then I should see the checkout error "Error: Postal Code is required"

  @negative  @allure.label.epic:Checkout_UI @allure.label.severity:high @allure.label.owner:QE
  Scenario Outline: Login is rejected for <reason>
    Given I am on the login page
    When I log in with username "<username>" and password "<password>"
    Then I should see the login error "<error>"
    And I should still be on the login page

    Examples:
      | reason              | username        | password     | error                                                                     |
      | a locked-out user   | locked_out_user | secret_sauce | Epic sadface: Sorry, this user has been locked out.                       |
      | a wrong password    | standard_user   | wrong_pass   | Epic sadface: Username and password do not match any user in this service |
      | a missing username  |                 | secret_sauce | Epic sadface: Username is required                                        |
      | a missing password  | standard_user   |              | Epic sadface: Password is required                                        |
