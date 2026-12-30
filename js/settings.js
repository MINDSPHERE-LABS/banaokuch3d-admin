// Banaokuch3D Admin - Store Operation Settings

async function loadSettings() {
  try {
    const res = await fetch(`${API_BASE_URL}/settings`);
    if (!res.ok) throw new Error("Could not load settings");
    const settings = await res.json();
    inputSettingsThreshold.value = settings.delivery_charge_threshold;
    inputSettingsCharge.value = settings.delivery_charge;
    if (inputSettingsCodFee) inputSettingsCodFee.value = settings.cod_fee !== undefined ? settings.cod_fee : 40;
    if (inputSettingsPrepaidDiscount) inputSettingsPrepaidDiscount.value = settings.prepaid_discount_percent !== undefined ? settings.prepaid_discount_percent : 15;
    inputSettingsCod.checked = settings.cod_enabled;
    if (inputSettingsUpi) inputSettingsUpi.checked = settings.upi_enabled !== false;
  } catch (err) {
    console.error("Error loading store settings:", err);
    showToast("Error loading store configurations.");
  }
}

async function handleSettingsSubmit(e) {
  e.preventDefault();
  const threshold = parseFloat(inputSettingsThreshold.value);
  const charge = parseFloat(inputSettingsCharge.value);
  const codFee = inputSettingsCodFee ? parseFloat(inputSettingsCodFee.value) : 40.0;
  const prepaidDiscountPercent = inputSettingsPrepaidDiscount ? parseFloat(inputSettingsPrepaidDiscount.value) : 15.0;
  const codEnabled = inputSettingsCod.checked;
  const upiEnabled = inputSettingsUpi ? inputSettingsUpi.checked : true;

  try {
    const res = await fetch(`${API_BASE_URL}/settings`, {
      method: 'PUT',
      headers: getAdminHeaders(),
      body: JSON.stringify({
        delivery_charge_threshold: threshold,
        delivery_charge: charge,
        cod_fee: codFee,
        prepaid_discount_percent: prepaidDiscountPercent,
        cod_enabled: codEnabled,
        upi_enabled: upiEnabled
      })
    });

    if (!res.ok) throw new Error("Could not update settings");
    const updated = await res.json();
    showToast("Store configurations updated!");
    
    inputSettingsThreshold.value = updated.delivery_charge_threshold;
    inputSettingsCharge.value = updated.delivery_charge;
    if (inputSettingsCodFee) inputSettingsCodFee.value = updated.cod_fee !== undefined ? updated.cod_fee : 40;
    if (inputSettingsPrepaidDiscount) inputSettingsPrepaidDiscount.value = updated.prepaid_discount_percent !== undefined ? updated.prepaid_discount_percent : 15;
    inputSettingsCod.checked = updated.cod_enabled;
    if (inputSettingsUpi) inputSettingsUpi.checked = updated.upi_enabled !== false;
  } catch (err) {
    console.error("Error saving configurations:", err);
    showToast("Error saving configurations.");
  }
}
