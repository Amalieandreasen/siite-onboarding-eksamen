-- Offboarding-skabelonen (krav 17 og 26). Generisk eksempelliste i den offentlige kopi.
-- Engelsk står i text og options, oversættelser i translations.
-- options i translations skal have samme rækkefølge som de engelske.
TRUNCATE offboarding_template_items RESTART IDENTITY;

INSERT INTO offboarding_template_items (category, text, position, options, translations)
VALUES
    ('Access and security',
        'Deactivate the person''s accounts in the company''s systems and end all sessions',
        0, '[]',
        '{"da": {"text": "Deaktivér personens konti i virksomhedens systemer, og afslut alle sessioner", "options": []}}'),
    ('Access and security',
        'Change shared passwords the person has known',
        1, '[]',
        '{"da": {"text": "Skift delte adgangskoder, som personen har kendt", "options": []}}'),
    ('Access and security',
        'Remove admin roles on company pages and accounts',
        2, '[]',
        '{"da": {"text": "Fjern admin-roller på virksomhedens sider og konti", "options": []}}'),
    ('Access and security',
        'Move two-factor authentication on shared logins away from the person''s phone',
        3, '[]',
        '{"da": {"text": "Flyt totrinsbekræftelse på fælles logins væk fra personens telefon", "options": []}}'),

    ('Data and handover',
        'Move ownership of files and boards before the account is deleted',
        4, '["Transfer to colleague", "Archive"]',
        '{"da": {"text": "Flyt ejerskab af filer og boards, før kontoen slettes", "options": ["Overdrag til kollega", "Arkivér"]}}'),
    ('Data and handover',
        'Handle mailbox',
        5, '["Convert to shared mailbox", "Forward and set auto-reply"]',
        '{"da": {"text": "Håndtér mailen", "options": ["Konvertér til delt postkasse", "Videresend og sæt autosvar"]}}'),
    ('Data and handover',
        'Hand over customers and leads',
        6, '["Transfer to colleague", "Return to shared pool"]',
        '{"da": {"text": "Overdrag kunder og leads", "options": ["Overdrag til kollega", "Læg tilbage i fælles pulje"]}}'),
    ('Data and handover',
        'Document ongoing tasks, agreements and contacts',
        7, '[]',
        '{"da": {"text": "Dokumentér igangværende opgaver, aftaler og kontakter", "options": []}}'),

    ('Equipment and practical',
        'Collect computer, phone, keys and access card, and reset the devices',
        8, '[]',
        '{"da": {"text": "Indsaml computer, telefon, nøgler og adgangskort, og nulstil enhederne", "options": []}}'),
    ('Equipment and practical',
        'Decide on company phone number',
        9, '["Transfer to colleague", "Keep for the company", "Cancel the number"]',
        '{"da": {"text": "Tag stilling til firmatelefonnummeret", "options": ["Overdrag til kollega", "Behold i firmaet", "Opsig nummeret"]}}'),
    ('Equipment and practical',
        'Cancel licences that are no longer needed',
        10, '[]',
        '{"da": {"text": "Opsig overflødige licenser", "options": []}}');