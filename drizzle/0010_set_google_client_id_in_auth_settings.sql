INSERT INTO settings (key, value) VALUES ('auth_settings', '{"smsApiUrl":"","smsApiKey":"","smsSender":"","googleClientId":"33592536668-he07dct298i7tek1dp5cm1blqtsnknpt.apps.googleusercontent.com","googleRedirectUri":"https://separbohran.ir"}')
ON CONFLICT(key) DO UPDATE SET value = json_set(
  CASE WHEN json_valid(settings.value) THEN settings.value ELSE '{}' END,
  '$.googleClientId', '33592536668-he07dct298i7tek1dp5cm1blqtsnknpt.apps.googleusercontent.com',
  '$.googleRedirectUri', 'https://separbohran.ir'
);
