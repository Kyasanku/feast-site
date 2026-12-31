// Bring Home the Feast ran 1 to 31 December 2026. At midnight in Kampala the public pages become the shop finder only:
// no offer prices, no new gift vouchers, no bulk requests. Vouchers already bought or given stay redeemable until 31 January 2027.
// The pages use the same moment in /season.js; change both together.
const END = Date.parse("2027-01-01T00:00:00+03:00");
// Someone who paid just before midnight may still be typing the transaction ID, so orders already in progress get one more hour.
const GRACE = 60 * 60 * 1000;
module.exports = { over: () => Date.now() >= END, shut: () => Date.now() >= END + GRACE };
