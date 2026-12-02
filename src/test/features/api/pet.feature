@api
Feature: Petstore API
  As a consumer of the Petstore API
  I want to create, retrieve and delete pets
  So that the store's pet records stay accurate

  @smoke @positive @allure.label.epic:Pet_API @allure.label.severity:critical @allure.label.owner:QE
  Scenario: Create a pet and retrieve it by its id
    Given I have a new pet named "Biscuit" with status "available"
    When I create the pet
    Then the response status should be 200
    And the response body should match the pet I sent
    And retrieving the pet by its id should return the same pet

  @negative @allure.label.epic:Pet_API @allure.label.severity:critical @allure.label.owner:QE
  Scenario: A deleted pet can no longer be retrieved
    Given a pet named "Ghost" exists in the store
    When I delete the pet
    Then the response status should be 200
    When I request the pet by its id
    Then the response status should be 404
    And the error message should be "Pet not found"

  @negative @allure.label.epic:Pet_API @allure.label.severity:medium @allure.label.owner:QE
  Scenario Outline: Requesting a pet with a non-numeric id is rejected
    When I request the pet with id "<petId>"
    Then the response status should be 404
    And the error message should contain "NumberFormatException"

    Examples:
      | petId |
      | abc   |
      | 1.5   |

  @negative @allure.label.epic:Pet_API @allure.label.severity:high @allure.label.owner:QE
  Scenario: Creating a pet with a malformed JSON body is rejected
    When I create a pet with the raw body '{"name": "Broken",'
    Then the response status should be 400
    And the error message should be "bad input"
