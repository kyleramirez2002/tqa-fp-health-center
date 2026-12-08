*** Settings ***
Documentation     M5 Robot Framework UI Test Suite for Municipal Health & Clinic System
Library           SeleniumLibrary
Resource          secrets.robot

Suite Setup       Open Clinic Application
Suite Teardown    Close Browser

*** Variables ***
${URL}            file:///C:/Users/Administrator/Desktop/tqa-fp-health-center/app/index.html
${BROWSER}        Chrome

*** Keywords ***
Open Clinic Application
    Open Browser    ${URL}    ${BROWSER}
    Maximize Browser Window
    Set Selenium Implicit Wait    5s

Register Patient
    [Arguments]    ${name}    ${dob}    ${gender}    ${phone}
    Input Text      css=input[placeholder*='Maria Santos']    ${name}
    Press Keys      css=input[type='date']    ${dob}
    Select From List By Label    css=select    ${gender}
    Input Text      css=input[placeholder*='0917']    ${phone}
    Input Text      css=input[placeholder*='Barangay']    Basak, Lapu-Lapu
    Click Button    xpath=//button[contains(text(),'Save Patient Record')]

Dispense Medicine Qty
    [Arguments]    ${qty}
    Input Text      css=input[type='number']    ${qty}
    Click Button    xpath=//button[contains(text(),'Dispense')]

*** Test Cases ***
TC-F01 Dashboard Navigation and Status Check
    [Documentation]    Verify clinic dashboard header and key metric cards load
    [Tags]             smoke
    Page Should Contain    Municipal Health & Clinic Appointment System
    Page Should Contain    Registered Patients
    Page Should Contain    Scheduled / Queue

TC-F02 Reset Sample Data Action
    [Documentation]    Verify resetting clinic sample data
    Click Button           xpath=//button[contains(text(),'Reset Sample Data')]
    Page Should Contain    Elena Reyes

TC-F03 Register New Patient Record
    [Documentation]    Register a new patient into the clinic system
    [Tags]             smoke
    Register Patient       Juana Dela Cruz    05121995    Female    09171234567
    Page Should Contain    Juana Dela Cruz

TC-F04 Search Patient Queue
    [Documentation]    Filter appointment queue by patient name
    Input Text             css=input[placeholder*='Search patient']    Elena Reyes
    Page Should Contain    Elena Reyes

TC-F05 Mark Queue Status Waiting
    [Documentation]    Advance appointment status to Waiting
    [Tags]             smoke
    Click Button           xpath=(//button[contains(text(),'Mark Waiting')])[1]
    Page Should Contain    Waiting

TC-F06 Mark Queue Status In Consultation
    [Documentation]    Advance waiting patient to consultation
    Click Button           xpath=(//button[contains(text(),'Mark In Consultation')])[1]
    Page Should Contain    In Consultation

TC-F07 Dispense Paracetamol Medicine
    [Documentation]    Dispense available stock of Paracetamol 500mg
    Dispense Medicine Qty  2
    Page Should Contain    Dispensed

TC-F08 Dispense Quantity Boundary Check
    [Documentation]    Data-driven test for medicine dispensing inputs
    [Template]         Dispense Medicine Qty
    1
    3
    5
    10
