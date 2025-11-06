sj# TODO: Remove Amount in Words Calculation Logic

## Steps to Complete
- [x] Remove the numberToWords function from invoiceController.js.
- [x] Remove the calculation of amountInWords in createInvoice function.
- [x] Set amountInWords to the provided value or a default empty string to avoid null in DB.
- [ ] Test invoice creation to verify no calculation is performed and null is avoided.

## Dependent Files
- backend/controllers/invoiceController.js

## Followup Steps
- Run the backend server and create a test invoice to confirm amountInWords is handled without calculation.
