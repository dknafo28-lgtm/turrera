import { test } from "node:test";
import assert from "node:assert/strict";
import { contactsFromText } from "./contacts.mjs";

test("Public Surplus offsite contact", () => {
  assert.deepEqual(contactsFromText("Unknown condition. Auction is offsite, please contact: JD Younker jyounker@nmsu.edu 575-270-6776 Auction Location: Plant Science Research Center"),
    [{ name: "JD Younker", phone: "(575) 270-6776", email: "jyounker@nmsu.edu" }]);
});

test("email only, no name", () => {
  assert.deepEqual(contactsFromText("ALL COMMUNICATION via EMAIL to ... jhammer@seattleschools.org PICKUP DAYS ARE LIMITED, PLEASE E-MAIL jhammer@seattleschools.org"),
    [{ email: "jhammer@seattleschools.org" }]);
});

test("auction-house mailboxes and toll-free lines are skipped; the named person stays", () => {
  assert.deepEqual(contactsFromText("please contact us at contact@jjkane.com or 800-531-6074 for more details. For pre-sale questions, please contact Deryk Goff @ (985) 334-2812 or Deryk.Goff@jjkane.com."),
    [{ name: "Deryk Goff", phone: "(985) 334-2812" }]);
  assert.deepEqual(contactsFromText("For pre-sale questions, please contact Ben Cox (572) 235-0552 (Buyer is responsible for removal."), [{ name: "Ben Cox", phone: "(572) 235-0552" }]);
});

test("titles aren't names; VINs and mileage aren't phones", () => {
  assert.deepEqual(contactsFromText("please email the confirmation details to the Sales Contracting Officer at shannell.long@gsa.gov on the sale close date."), [{ email: "shannell.long@gsa.gov" }]);
  assert.deepEqual(contactsFromText("Mileage: 41,627. VIN: 3CUDCED8RG175933. Lot 2026-11-30"), []);
});
