export async function syncOrderToGoogleSheets(order, settings) {
  // Placeholder for production Google Sheets API write.
  // Use service account credentials and append rows to settings.connectedSheets.ordersSheetId.
  return { ok: true, orderId: order.id, targetSheet: settings.connectedSheets?.ordersSheetId || "" };
}

export async function syncUserToGoogleSheets(user, settings) {
  return { ok: true, userId: user.id, targetSheet: settings.connectedSheets?.usersSheetId || "" };
}

export async function uploadRiderDocumentsToDrive(riderForm, settings) {
  return { ok: true, riderId: riderForm.id, folder: settings.connectedDriveFolderId || "" };
}
