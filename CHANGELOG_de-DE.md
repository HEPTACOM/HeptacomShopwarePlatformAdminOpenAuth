# Unreleased

**Behoben**

* Anmeldung inaktiver Benutzer per SSO behoben für Shopware vor 6.7.13.0, wo Shopware diese selbst noch anmelden lässt. Die Prüfung gilt jetzt ab Shopware 6.7.13.0, da der Kern sie ab dort erzwingt
* Behoben, dass ein verbrauchter `state` eines fehlgeschlagenen Logins beim erneuten Versuch noch einmal gesendet wurde, was zu einem "Expired"-Fehler führte

# 9.3.0

**Hinzugefügt**

* Mitschnitt der Assertion-ID je Client bis zum Ablauf der SAML-Anfrage hinzugefügt
* Interface `\Heptacom\AdminOpenAuth\Contract\Client\RequestHostRestrictionContract` hinzugefügt, um HTTP-Anfragen an bestimmte Hosts einzuschränken
* Fehlercode `1763600001` hinzugefügt, wenn ein Host außerhalb der Liste genutzt werden würde
* Fehlercode `1795629378` hinzugefügt, wenn ein One-Time-Token in einem anderen Browser eingelöst wird als dem, der den Login gestartet hat, sowie eine Benachrichtigung in der Administration, die Anmeldung in diesem Browser neu zu starten
* Fehlercode `1795701277` und Warnung im Log hinzugefügt, wenn ein One-Time-Token auf einem anderen Host eingelöst wird als dem, auf dem der Login gestartet wurde, sowie eine Benachrichtigung in der Administration mit einem Link zur Administration auf diesem Host
* `LoginInterface::createOneTimeToken()` hinzugefügt, um ein separates, kurzlebiges One-Time-Token für den Login nutzen zu können. *Betrifft nur eigene Implementierungen von `LoginInterface`*
* Cookie `heptacom_admin_open_auth_binding` (`HttpOnly`, `SameSite=Lax`, `Secure` bei HTTPS) hinzugefügt
* Warnhinweis in Provider-Liste und Provider-Bearbeitung der Administration für Regeln, die jeden Benutzer zum Administrator machen
* Bei jedem Login, bei dem eine solche Regel Administratorrechte vergibt, wird ein Warnhinweis protokolliert
* Neue Einstellung `unconditionalAdminAcknowledged` in der Aktionskonfiguration von Rollenzuweisungsregeln
* Mitschnitt des zeitlichen Ablaufs des Passwortbestätigungsablaufs für mögliche Fehleranalyse hinzugefügt
* Neues Feld für Zugangsdaten an Clients hinzugefügt, um Geheimnisse mit dem APP_SECRET verschlüsselt abspeichern zu können
* Tabelle `heptacom_admin_open_auth_sso_refresh_token` hinzugefügt, um den SSO-Anmeldezeitpunkt von Refresh-Tokens zu speichern
* Plugin-Einstellung `maxSsoSessionLifetime` (Standard: 12 Stunden) hinzugefügt, um das Erzwingen einer täglichen Neuanmeldung zu ermöglichen. *Betrifft alle SSO-Anmeldungen: Ohne Anpassung des Werts ist nach 12 Stunden eine Neuanmeldung nötig*
* Einstellung „Zusätzliche Administrations-Hosts“ (`additionalAllowedHosts`) hinzugefügt, um weitere Hostnamen aufzuführen, unter denen die Administration erreichbar ist
* Provider-Einstellung `trustIdpEmails` („Unbestätigten E-Mail-Adressen vertrauen“) hinzugefügt, um die Kompatibilität mit Identity-Providern feiner einzustellen, die nicht angeben, ob eine E-Mail-Adresse verifiziert ist (z. B. SAML2, Jira, Microsoft Entra ID). Sie ist für bestehende Provider aktiviert und für neue deaktiviert
* `User::$emailVerified` hinzugefügt, das der OpenID-Connect-Client aus dem Claim `email_verified` befüllt
* Fehlercode `HEPTACOM_ADMIN_OPEN_AUTH__USER_EMAIL_LINK_NOT_ALLOWED` hinzugefügt, wenn ein Login auf einen bestehenden Benutzer trifft, der den Provider zuerst im Benutzerprofil verbinden muss

**Geändert**

* Abhängigkeit `onelogin/php-saml: ^4.5.0` angehoben auf aktuellere Version
* Bezeichnung der Berechtigung für SSO-Provider weist nun darauf hin, dass das Bearbeiten mit Administratorrechten vergleichbar ist
* Bearbeiten-Berechtigung für SSO-Provider enthält nun das Lesen von Benutzern und Rollen
* Abhängigkeit `mtdowling/jmespath.php: ^2.9.4` angehoben auf aktuellere Version
* SAML2-Anfragen akzeptieren die Parameter `SAMLResponse` und `RelayState` nur vom Request-Body statt der Query-Parameter. *Betrifft nur Identity-Provider, die die Antwort per GET senden*
* Microsoft Entra OIDC geändert, um eigene Anfragen auf `graph.microsoft.com` zu beschränken
* Jira OAuth geändert, um eigene Anfragen auf `api.atlassian.com` und `auth.atlassian.com` zu beschränken
* Die `@odata.nextLink`-Paginierung der OData-Request-Regeln ist auf 10 Seiten begrenzt
* `LoginInterface::pop()` erwartet nun das neue One-Time-Token statt des States und ist für Login und Bestätigung integriert. *Betrifft nur eigene Aufrufe oder Implementierungen von `LoginInterface`*
* Beim Speichern einer Regel, die jeden Benutzer zum Administrator macht, muss dies nun bestätigt werden
* Routendefinitionen mit ACL-Hinweisen versehen wie das DAL bereits geprüft hätte für eine klare Fehlermeldung
* Profilansicht angepasst an den Shopware-Standard bezüglich verknüpfter Loginanbieter und Loginstatus
* Import von Benutzerbildern kompatibel gemacht mit `RequestHostRestrictionContract`
* OpenID-Connect-Logs übergeben nun die Exception als Log-Kontext statt ihres Stacktraces, damit Monitoring-Integrationen sie auswerten können
* Benutzerzuordnung beim Login bevorzugt nun die bestehende Verknüpfung der Identität mit dem Provider. Die E-Mail-Adresse wird nur bei der ersten Anmeldung einer Identität verwendet und nur, wenn sie verifiziert ist oder ihr über die Provider-Einstellung vertraut wird. *Betrifft nur die erste Anmeldung einer Identität mit unbestätigter E-Mail-Adresse bei Providern, denen nicht vertraut wird*
* Administratoren und Benutzer, die bereits mit einer Identität verknüpft sind, werden nur noch über das Verbinden des Providers im Benutzerprofil verknüpft. *Betrifft nur Benutzer, die sich mit einem weiteren Provider anmelden*
* Beim Login, der einen bestehenden Benutzer mit einem Provider verknüpft, bleiben Administrator-Kennzeichen und Rollen des Benutzers erhalten. *Betrifft nur die erste Anmeldung eines bestehenden Benutzers über einen Provider*
* Die Regelbedingung E-Mail-Adresse trifft nur noch auf verifizierte oder vertraute E-Mail-Adressen zu. *Für bestehende Provider ohne Auswirkung, da `trustIdpEmails` dort aktiviert ist*
* Der SAML2-Client verwendet nur noch den ersten Wert des E-Mail-Attributs. *Betrifft nur SAML2-Provider, die mehrere E-Mail-Adressen senden*
* `UserEmailInterface::searchUser` erwartet nun die Client-ID. *Betrifft nur eigene Aufrufe oder Implementierungen von `UserEmailInterface`*
* Anzeige der Passworteinstellungen im Benutzerprofil und der Passwortbestätigung für Benutzer ohne Leseberechtigung auf die Systemkonfiguration ermöglicht
* Weiterleitung nach dem Login erwartet nun denselben aktiven Identity Provider, mit dem der Login gestartet wurde

**Entfernt**

* Unterstützung für `robrichards/xmlseclibs` unter 4.0.1 durch Konflikt mit `robrichards/xmlseclibs: <4.0.1` entfernt. *Betrifft nur Projekte, die eine ältere Version festschreiben*

**Behoben**

* Regelbedingungen auf Attributen mit mehreren Werten (SAML2-Rolle, E-Mail-Adressen, Microsoft-Entra-ID-Gruppen) geändert: `!=` trifft nun zu, wenn keiner der Werte in der Liste ist, `=` trifft zu, wenn mindestens ein Wert in der Liste ist. *Betrifft nur Regeln, die `!=` auf diesen Attributen nutzen*
* Login mit einer Identity-Provider-Antwort ohne Benutzerkennung oder gültige E-Mail-Adresse behoben, damit Shopware eine E-Mail-Adresse im E-Mail-Feld zugesichert wird
* SAML2-Provider-Einstellung `requestedAuthnContext` für komplexe Identity-Provider angepasst
* Weiterleitung für alle Flows auf die neue Host-Einstellung und bestehende einheitliche Redirect-Domain angepasst
* Nutzung von Entity-ID und ACS-URL für JumpCloud- und SAML2-Flows auf die neue Host-Einstellung und bestehende einheitliche Redirect-Domain angepasst
* Verbinden eines Providers im Benutzerprofil bei abweichenden E-Mail-Adressen behoben
* Verknüpfen und Bestätigen von Identity Providern im Benutzerprofil für Benutzer ohne Berechtigungen auf die Identity-Provider-Konfiguration behoben
* Fehlermeldung nach dem Login bei nicht-RFC-3986-konformen Werten des Parameters `redirectTo` behoben
* Der One-Time-Token-Grant stellte auch für inaktive Benutzer ein Access-Token aus. Shopware 6.7.13 und neuer lehnen dieses Token bei jeder API-Anfrage ab, wodurch die Administration nach dem SSO-Login leer blieb; der Grant lehnt nun wie der Passwort-Grant mit `invalid_credentials` ab. Siehe [Nicky Gerritsen - Let's Talk's Beitrag auf GitHub](https://github.com/HEPTACOM/HeptacomShopwarePlatformAdminOpenAuth/pull/66)
* Die Login-Seite der Administration ignorierte einen fehlgeschlagenen One-Time-Token-Austausch. Sie zeigt nun dieselbe Benachrichtigung wie ein fehlgeschlagener Passwort-Login an und entfernt den `state`-Parameter, damit ein Neuladen den Austausch nicht wiederholt. Siehe [Nicky Gerritsen - Let's Talk's Beitrag auf GitHub](https://github.com/HEPTACOM/HeptacomShopwarePlatformAdminOpenAuth/pull/66)
* Die SSO-Anmeldung landet nicht mehr immer auf der Startseite der Administration, sondern öffnet wie die Passwort-Anmeldung die ursprünglich aufgerufene Seite, z. B. einen direkten Link auf eine Bestellung oder einen Kunden. Siehe [Tschasmine's Beitrag auf GitHub](https://github.com/HEPTACOM/HeptacomShopwarePlatformAdminOpenAuth/pull/67)
* Ausgabe eines One-Time-Tokens bei parallelen Anfragen behoben, sodass nur eine Anfrage den Login erhält
* Login behoben, der mit `Column 'refresh_token' cannot be null` fehlschlug, wenn der Identity Provider kein Refresh-Token liefert und die Einstellung zum Speichern der Benutzer-Zugriffsschlüssel aktiv ist. Siehe [GitHub-Issue #64](https://github.com/HEPTACOM/HeptacomShopwarePlatformAdminOpenAuth/issues/64)

# 9.2.0

**Hinzugefügt**

* Provider-Einstellung `fetchPicture` für OpenID Connect und Microsoft Entra ID hinzugefügt, um das Benutzerbild vom Identity Provider als Avatar des Administrationsbenutzers zu importieren. Siehe [tinect's Beitrag auf GitHub](https://github.com/HEPTACOM/HeptacomShopwarePlatformAdminOpenAuth/pull/52)
* `User::$picture` hinzugefügt, um ein heruntergeladenes Benutzerbild von einem Client an den User-Resolver zu übergeben. Siehe [tinect's Beitrag auf GitHub](https://github.com/HEPTACOM/HeptacomShopwarePlatformAdminOpenAuth/pull/52)
* Neue Methode `ClientLoaderInterface::loadFromCriteria` hinzugefügt um einen Client per Criteria statt nur per ID zu laden, mit der neuen `LoadClientCriteriaNotFoundException` wenn nichts gefunden wird. Eigene Implementierungen von `ClientLoaderInterface` müssen sie implementieren

**Geändert**

* SAML2-Logs übergeben nun die Exception als Log-Kontext statt ihres Stacktraces, damit Monitoring-Integrationen sie auswerten können. Siehe [Nicky Gerritsen - Let's Talk's Beitrag auf GitHub](https://github.com/HEPTACOM/HeptacomShopwarePlatformAdminOpenAuth/pull/62)
* Bei der Prüfung der SAMLResponse wird zusätzlich der Response-Fehler des Identity Providers protokolliert, der die Ursache der fehlgeschlagenen Prüfung benennt. Siehe [Nicky Gerritsen - Let's Talk's Beitrag auf GitHub](https://github.com/HEPTACOM/HeptacomShopwarePlatformAdminOpenAuth/pull/62)
* Bereich zum Ändern von Rollenzuweisungsregeln mehr Platz gegeben für komplexe Regeleingabemasken

**Entfernt**

* Array-Erweiterung `picture` an `User` im OpenID Connect Client entfernt, die nur die Bild-URL enthielt; stattdessen `User::$picture` verwenden. Siehe [tinect's Beitrag auf GitHub](https://github.com/HEPTACOM/HeptacomShopwarePlatformAdminOpenAuth/pull/52)

**Behoben**

* Verlinkung zur JMES Path Dokumentation wieder klickbar gemacht
* Eingabe für externe URLs in Regeleingabemaske korrigiert (GitHub Issue #63)
* `TypeError` bei der Ausführung der Login-Regeln behoben, wenn ein Client keine geladene Regel-Assoziation oder keine `oauthClient`-Erweiterung besitzt (nur bei Nutzung als Bibliothek). Siehe [Nicky Gerritsen - Let's Talk's Beitrag auf GitHub](https://github.com/HEPTACOM/HeptacomShopwarePlatformAdminOpenAuth/pull/58)
* Fehlende SSO-Login-Buttons auf der Login-Seite der Administration seit Shopware 6.7.15 behoben
* Der Link "Passwort vergessen" wird bei aktiviertem `denyPasswordLogin` seit Shopware 6.7.15 nicht mehr auf der Login-Seite der Administration angezeigt
* Die Überschrift der Login-Seite der Administration wird bei aktiviertem `denyPasswordLogin` nicht mehr ausgeblendet

# 9.1.1

**Behoben**

* Aktive SVG Bestandteile (CSS) in den Vorschaubildern ausgetauscht gegen eindeutige SVG Bestandteile ausgetauscht ohne visuelle Einbußen um den Community Store Richtlinien zu folgen
* PHP-Deprecation in `ClientAuthorizationMiddleware` behoben, indem der optionale Konstruktorparameter `$clientScopes` hinter den erforderlichen Parameter `$cache` verschoben wurde
* `redirectTo`-Validierung in der Remote-Login-Route behoben, sodass protokollrelative URLs ebenfalls abgelehnt werden. Siehe [Nicky Gerritsen - Let's Talk's Beitrag auf GitHub](https://github.com/HEPTACOM/HeptacomShopwarePlatformAdminOpenAuth/pull/57)
* `StateResolver` gibt die Payload eines bereits abgelaufenen Logins nicht mehr zurück. Siehe [Nicky Gerritsen - Let's Talk's Beitrag auf GitHub](https://github.com/HEPTACOM/HeptacomShopwarePlatformAdminOpenAuth/pull/57)
* Die Redirect-Route akzeptiert keinen abgelaufenen oder unbekannten Login-State mehr, sondern wirft `RedirectReceiveInvalidStateException`. Siehe [Nicky Gerritsen - Let's Talk's Beitrag auf GitHub](https://github.com/HEPTACOM/HeptacomShopwarePlatformAdminOpenAuth/pull/57)

# 9.1.0

**Hinzugefügt**

* Neue Konfigurationsoptionen `enableUnifiedRedirectDomain` und `unifiedRedirectDomain` hinzugefügt um die Verwendung einer einzigen, vereinten Domain für den IdP-Umleitung zur Shopware zu ermöglichen. (kopiert aus 8.1.0)
* Neuer Karte auf der Detailseite des Benutzers in der Administration hinzugefügt um den SSO-Zustand eines Benutzers anzuzeigen. Siehe [tinect's Beitrag auf GitHub](https://github.com/HEPTACOM/HeptacomShopwarePlatformAdminOpenAuth/pull/47)
* Neuer Dienst `AuthorizedHttpClientFactory` hinzugefügt um autorisierte, PSR-18-kompatible HTTP-Clients unter Verwendung des Zugriffs-Tokens oder der konfigurierten Client-Anmeldeinformationen zu erstellen

**Geändert**

* Log-Nachrichten in eigenen Logging-Kanal `heptacom_admin_open_auth` verschoben

**Behoben**

* Abhängigkeit zu shopware/core anders strukturiert um Major-Updates zu verbieten. Siehe [tinect's Beitrag auf GitHub](https://github.com/HEPTACOM/HeptacomShopwarePlatformAdminOpenAuth/pull/44)
* Plugin-Startfehler auf Shopware 6.7.11 behoben, der dadurch entstand, dass `McpAuthenticationListener` das dekorierte `OneTimeTokenClientRepository` anstelle des erwarteten konkreten `ClientRepository` erhielt (GitHub Issue #56)
* Behebung von Problemen bei der Verwendung einem benutzerdefinierten `SHOPWARE_ADMINISTRATION_PATH_NAME` (GitHub Issue #45)
* Implementierung einer strengeren Validierung von JWT-Signaturen, die zuvor vom IdP empfangen wurden
* Behebung unvollständiger Client-Validierung
* Behebung unvollständiger frühzeitiger Überprüfung der Anmeldefehlerzeit
* Behebung unvollständiger Prüfung auf Aktiv-Einstellung in ClientFeatureChecker
* Behebung des OIDC-Anbieters, um keine dynamischen Eigenschaftswarnungen mehr auszugeben
* Speichern von Benutzer-Token nur dann, wenn ein Zugriffstoken vorhanden ist. Zuvor war ein Refresh-Token erforderlich

**Entfernt**

* Feld `ClientFeatureCheckerInterface::canUsersBecomeAdmin` entfernt, da seit Version 6 nicht mehr genutzt

# 9.0.0

**Hinzugefügt**

* Kompatibilität mit Shopware 6.7 und zugehörigen Abhängigkeiten hinzugefügt

**Behoben**

* Verwendung einer veralteten Assoziation beim Login behoben

**Entfernt**

* Shopware 6.6 Kompatibilität wurde entfernt

# 8.1.0

**Hinzugefügt**

* Einstellungen `enableUnifiedRedirectDomain` und `unifiedRedirectDomain` hinzugefügt zum Einrichten einer einheitlichen Rücksprungadresse für Shops mit mehreren validen Basis-URLs für Logins für weiterhin einzelne Adresse im IdP zur Freischaltung (Übernahme aus Version 9.1.0)

**Behoben**

* Fehler behoben, der zu Fehlern führte, wenn ein individueller `SHOPWARE_ADMINISTRATION_PATH_NAME` verwendet wird (GitHub Issue #45)

# 8.0.0

**Hinzugefügt**

* Login-Aktionen hinzugefügt, um das Erstellen von individuellen Aktionen nach dem Login zu ermöglichen
* `gmp` und `bcmath` als empfohlene PHP-Erweiterungen in `composer.json` hinzugefügt (GitHub Issue #5)
* Konfiguration hinzugefügt, um Benutzer automatisch für den Login zum Identity Provider weiterzuleiten
* ID-Token Bedingung für OpenID Connect basierte Provider hinzugefügt (GitHub Issue #34)

**Geändert**

* Rollen-Zuweisung überarbeitet, damit diese die Login-Aktionen verwenden
* JWT Bibliotheken (`web-token/jwt-core`, `web-token/jwt-signature*`) mit neuer Bibliothek (`web-token/jwt-library`) ersetzt (GitHub Issue #29)
* Anlage von neuen Benutzern überarbeitet, um Benutzer ohne Admin-Rechte anzulegen. Die Berechtigungen werden später im Login-Prozess zugewiesen (GitHub Issue #12)
* Azure AD in technisch in Entra ID umbenannt (siehe Abkündigungen [v7.0.0](#700))

**Behoben**

* Abhängigkeit zur Shopware Standard Storefront entfernt für Unterstützung von Projekten, die ausschließlich Headless-Verkaufskanäle vorsehen (GitHub Issue #37)

# 7.1.1

**Behoben**

* Fehler behoben, der zu Fehlern führte, wenn ein individueller `SHOPWARE_ADMINISTRATION_PATH_NAME` verwendet wird (GitHub Issue #45)

# 7.1.0

**Hinzugefügt**

* Einstellungen `enableUnifiedRedirectDomain` und `unifiedRedirectDomain` hinzugefügt zum Einrichten einer einheitlichen Rücksprungadresse für Shops mit mehreren validen Basis-URLs für Logins für weiterhin einzelne Adresse im IdP zur Freischaltung (Übernahme aus Version 9.1.0)

# 7.0.2

**Geändert**

* Standardwert für `keepUserUpdated` in der Client-Konfiguration auf `true` geändert, übernommen von [6.0.5](#605)

**Behoben**

* Fehler behoben, der unter bestimmten Umständen dazu führte, dass der Login-Prozess, nach Weiterleitung vom Identity Provider zurück zu Shopware, nicht abgeschlossen wurde (GitHub Issues #26, #28, #31)
* Fehler behoben, der zu Fehlern führte, nachdem `database:migrate-destructive` ausgeführt wurde, übernommen von [6.0.4](#604) und [6.0.5](#605) (GitHub Issue #36)

# 7.0.1

**Hinzugefügt**

* Authentifizierter OData Request Bedingung für OpenID Connect basierte Provider hinzugefügt

**Behoben**

* Falsch negative Validierungen in der Gruppen IDs Bedingung im Microsoft Entra ID Provider behoben (GitHub Issue #27)
* Fehler behoben, der das Konfigurieren von Scopes bei OAuth Clients verhinderte. (GitHub Issue #33)
* Unvollständige Implementierung in `\Heptacom\AdminOpenAuth\Exception\UserMismatchException` behoben (GitHub Issue #33)

# 7.0.0

**Hinzugefügt**

* Kompatibilität mit Shopware 6.6 und zugehörigen Abhängigkeiten hinzugefügt

**Geändert**

* Microsoft Azure in Microsoft Entra ID umbenannt (nur Übersetzungen; siehe Abkündigungen)

**Entfernt**

* Shopware 6.5 Kompatibilität wurde entfernt

**Abgekündigt**

* Der Microsoft Azure Anbieter wird in Version 8.0.0 technisch in Microsoft Entra ID umbenannt

# 6.0.5

**Behoben**

* Spalte `keep_user_updated` wieder hinzugefügt. Diese könnte durch `database:migrate-destructive` gelöscht worden sein (GitHub Issue #36)

# 6.0.4

*Diese Version wurde aufgrund eines Fehlers zurückgezogen. Bitte Version 6.0.5 oder neuer verwenden.*

**Hinzugefügt**

* Authentifizierter OData Request Bedingung für OpenID Connect basierte Provider hinzugefügt (kopiert von 7.0.0)

**Behoben**

* Falsch negative Validierungen in der Gruppen IDs Bedingung im Microsoft Entra ID Provider behoben (kopiert von 7.0.0, GitHub Issue #27)
* Fehler behoben, der unter bestimmten Umständen dazu führte, dass der Login-Prozess, nach Weiterleitung vom Identity Provider zurück zu Shopware, nicht abgeschlossen wurde (GitHub Issues #26, #28, #31)
* Fehler behoben, der zu Fehlern führte, nachdem `database:migrate-destructive` ausgeführt wurde (GitHub Issue #36)

# 6.0.3

**Behoben**

* Kompatibilitätsprobleme mit Shopware 6.5.8.8 behoben. Siehe [Johannes's Beitrag auf GitHub](https://github.com/HEPTACOM/HeptacomShopwarePlatformAdminOpenAuth/pull/23)

# 6.0.2

**Behoben**

* Schreibfehler in deutschen Textbausteinen `heptacomAdminOpenAuthClient.providerFields.microsoft_azure_oidc.clientSecret` und `heptacomAdminOpenAuthClient.providerFields.jira.clientSecret` behoben. Siehe [Niklas Wolf's Beitrag auf GitHub](https://github.com/HEPTACOM/HeptacomShopwarePlatformAdminOpenAuth/pull/21)
* Eigenes URL Feld für Konfigurationen genutzt um automatische Änderungen vom Shopware URL Feld (GitHub Issue #20) zu verhindern um Benutzung von [goauthentik.io](https://goauthentik.io) zu ermöglichen

# 6.0.1

**Entfernt**

* Abhängigkeiten von Symfony in der Plugin „composer.json“ entfernt, da diese bereits im Shopware-Kern enthalten sind.

# 6.0.0

**Hinzugefügt**

* Dynamische Rollenzuweisung mithilfe konfigurierbarer Regeln in Clients
* Rollen/Gruppen zu Attributszuordnung im SAML2 und JumpCloud Provider hinzugefügt
* Authentifizierter Request Bedingung für OpenID Connect basierte Provider hinzugefügt
* Gruppen IDs Bedingung zum Microsoft Azure OIDC Provider hinzugefügt
* `User.Read` Scope zum Microsoft Azure OIDC Provider hinzugefügt. Dieser ist für die Gruppen IDs Bedingung erforderlich.

**Behoben**

* Fehler in Migration `Migration1685517455SetExpiredAndTypeToRequiredFields` behoben der bei MariaDB Installationen für Probleme sorgte
* Fehler behoben, der Aktualisieren von Rollenzuweisungen verhinderte, obwohl `keepUserUpdated` aktiviert war

**Entfernt**

* Statische Rollenzuweisung für Clients entfernt. Die statische Zuweisung wird automatisch zu einer Regel für die dynamische Zuweisung migriert.
* Die Konfigurationsoption `redirectUri`, die seit [v3.0.2](#302) abgekündigt ist und für die Löschung in [v5.0.0](#500) geplant war, wurde entfernt.

# 5.0.0

**Hinzugefügt**

* Kompatibilität mit Shopware 6.5 und zugehörigen Abhängigkeiten hinzugefügt
* Schaltfläche zum Herunterladen von Metadaten zur Komponente `heptacom-admin-open-auth-client-edit-page` hinzugefügt
* Konfigurationsoption `requestedAuthnContext` zum SAML2-Anbieter hinzugefügt
* Plugin-Konfigurationsoption `denyPasswordLogin` hinzugefügt, um Passwort-Login zu deaktivieren #14
* Popup-Block-Check für Benutzer-Bestätigungs-Modale hinzugefügt, der einen nahtloseren Bestätigungsfluss ermöglicht

**Geändert**

* Anbieter-Einstellungen wurden geändert, um eine eigene Komponente zu haben, anstatt `heptacom-admin-open-auth-client-edit-page` zu überschreiben
* `view/administration/index-js.html.twig` wurde so geändert, dass nur noch auf relevante Routenübereinstimmungen geprüft wird
* Änderung von `view/administration/index-js.html.twig`, um Login in `sw-inactivity-login` zu ermöglichen
* Login-Payload wurde geändert, um die angeforderte Redirect-URL zu speichern
* Das Laden von benutzerdefinierten Admin Vue-Komponenten wurde auf asynchrones Laden umgestellt
* SAML-Provider wurde geändert, um den angeforderten Authn-Kontext standardmäßig zu deaktivieren

**Entfernt**

* Shopware 6.4 Kompatibilität wurde entfernt
* Die Abhängigkeit `heptacom/open-auth` wurde entfernt und die Komponenten mit dem Plugin ausgeliefert
* Microsoft Azure (nicht OIDC) und die erforderliche Abhängigkeit `thenetworg/oauth2-azure` entfernt
* `Heptacom\AdminOpenAuth\Contract\TokenRefresherInterface` und Implementierung `Heptacom\AdminOpenAuth\Service\TokenRefresher` wurden entfernt

**Sicherheit**

* Kontobestätigungen können nicht mehr von anderen zulässigen Personen des selben Identitätsanbieters genutzt werden und somit Folgeaktionen auslösen

# 4.3.0-beta.2

**Behoben**

* `administration.heptacom.admin_open_auth.confirm` Route gefixt, indem ein Standardwert für `expiresAt` gesetzt wurde

# 4.3.0-beta.1

**Hinzugefügt**

* `type` zu Authentifizierungsstatus hinzugefügt um Verhaltensänderungen je OAuth Ablauf zu ermöglichen
* `expiresAt` zu Authentifizierungsstatus hinzugefügt um ungenutzte und bereits abgelaufene `authorization_code` zu entfernen
* `LoginsCleanupTask` als geplante Aufgabe hinzugefügt um unnutzbare Authentifizierungsstatus zu entfernen

**Behoben**

* Nutzung von typisierten Daten mit DBAL bei der Aktualisierung von Nicht-Administratorkonten korrigiert. Siehe [AndreasA's Beitrag auf GitHub](https://github.com/HEPTACOM/HeptacomShopwarePlatformAdminOpenAuth/pull/8)

# 4.2.1

* Fehler behoben, der das Zuweisen von Rollen verhinderte

# 4.2.0

* Konfiguration zum automatischen Zuweisen von Benutzerrollen für neue Benutzer, die nicht Administratoren sind, hinzugefügt.
* Konfiguration zum automatischen Aktualisieren von Benutzerdaten, wenn sich ein Nutzer via SSO anmeldet.
* `views/administration/heptacom-admin-open-auth/page/confirm.html.twig` geändert, damit das Popup direkt nach Speicherung der Daten im LocaleStorage geschlossen wird.
* `Heptacom\AdminOpenAuth\Service\UserResolver` und `Heptacom\AdminOpenAuth\Component\Provider\OpenIdConnectClient::getUser` geändert, damit dem Nutzer weitere Daten (z.B. Sprache and Zeitzone) hinzugefügt werden können.
* Durch Hinzufügen von Standard-Werten in `Heptacom\AdminOpenAuth\Database\ClientDefinition`, Probleme in `Heptacom\AdminOpenAuth\Controller\AdministrationController::createClient` behoben.
* Versionsmuster für Composer Abhängigkeit "thenetworg/oauth2-azure" von "^1.4" auf "^1.4 | ^2.0" geändert um Projekte mit PHP 8.0 als Minimumversion zu unterstützen (Danke an Hans Höchtl @hhoechtl)
* SAML2 Provider hinzugefügt
* JumpCloud Provider hinzugefügt

# 4.1.0

**Hinzugefügt**

* Konfiguration zum Deaktivieren der Administrationszuweisung an Clienteinstellungen hinzugefügt
* OpenID Connect Provider hinzugefügt
* Microsoft Azure OIDC Provider hinzugefügt, welcher anstelle der `thenetworg/azure-oauth2` Bibliothek, den OpenID Connect Provider verwendet
* Google Cloud Provider hinzugefügt
* Keycloak Provider hinzugefügt
* OneLogin Provider hinzugefügt
* Okta Provider hinzugefügt
* Cidaas Provider hinzugefügt
* Hilfe-Link zu `heptacom-admin-open-auth-client-edit-page` hinzugefügt
* Vue Benutzerverifikationskomponente `heptacom-admin-open-auth-user-confirm-login` hinzugefügt zum einfachen Bauen eigener Bestätigungsdialoge
* Bestätigung mit OAuth Anbieter, wenn nach dem Loginpasswort gefragt wird in `sw-verify-user-modal` (generische Bestätigungskomponente) und in `sw-profile-index` (eigenes Benutzerprofil) hinzugefügt, jedoch nicht in `sw-users-permissions-user-listing` (Administrationsbenutzerliste), da ein Eingriff in die Löschbestätigung nicht sicher zu ersetzen ist
* Berechtigung für OAuth Administratoren hinzugefügt

**Geändert**

* Provider hinzufügen Seite überarbeitet, um eine bessere Übersicht über die verfügbaren Provider zu bekommen
* `\Heptacom\AdminOpenAuth\Service\OpenAuthenticationFlow::getLoginRoutes` geändert, um die Clients nach Namen zu sortieren
* `sw-profile-index`-Erweiterung geändert, damit Änderungen an den eigenen OAuth-Einstellungen auch möglich sind, wenn nur die `user_change_me` Berechtigung erteilt wurde

**Abgekündigt**

* Der Microsoft Azure Provider wird in Version 5.0 durch den Microsoft Azure OIDC Provider vollständig ersetzt.

**Entfernt**

* Shopware 6.4.0 bis 6.4.10 Unterstützung entfernt

**Behoben**

* Fehler mit Shopware 6.4.11 Kompatibilität behoben
* Fehler behoben, der Probleme mit anderen Plugins, die `@Administration/administration/index.html.twig` extenden, verursacht hat
* Fehler behoben, der das Löschen von Benutzern verhindert, die sich über SSO eingeloggt haben.
* Fehler behoben, der die Darstellung von Checkboxen in der Administration auch außerhalb von Bereichen dieses Plugins beeinflusst hat

# 4.0.2

* Fehler mit Shopware 6.4.3 Kompatibilität behoben

# 4.0.1

* Fehler mit Shopware 6.4 Kompatibilität behoben

# 4.0.0

* Kompatibilität für Shopware 6.4 hinzugefügt
* Shopware 6.2 und 6.3 Unterstützung entfernt

# 3.0.3

* Fehler im Microsoft Azure Client behoben, wenn keine `redirectUri` in die Weiterleitungskette übergeben wurde, hat Microsoft die zuletzt angelegte Adresse verwendet. Der Benutzer wurde in eine andere Loginmaske geschickt und nicht eingeloggt

# 3.0.2

* Fehler im Microsoft Azure Client behoben, wenn Benutzer der Active Directory ohne Outlook Abonnement sich einloggen wollen
* API Verwendung verbessert bei Benutzerverknüpfung um zuverlässig HTTP Authentication Header zu schicken
* Darstellung zum Verknüpfen von Benutzern zeigt nun Namen anstelle des Clienttypen an
* Fehler behoben, dass nicht korrekt bereinigte Installationen mit Einstellung `redirectUri` nicht weiterarbeiten können

# 3.0.1

* Fehler behoben, dass die extrahierte Ressourcen nicht geladen werden können bei Plugininstallation

# 3.0.0

* Doppelten Eintrag in der Einstellungsübersicht in der Administration entfernt
* Fehler bei ZIP-Installation behoben, der externe Komponenten nicht korrekt geladen hat
* Rücksende URL wird automatisch generiert um Domain-Umzüge zu vereinfachen
* OpenAuth Codeverträge in eigenes Repository ausgelagert heptacom/open-auth
* Methode zum ClientContract hinzugefügt zum Autorisieren von API Anfragen
* ClientFactoryContract aus ClientLoader extrahiert
* ClientProviderRepositoryInterface in den Heptacom\OpenAuth\ClientProvider\Contract Namensraum als Contract überführt
* ClientProviderInterface in den Heptacom\OpenAuth\ClientProvider\Contract Namensraum als Contract überführt
* ClientInterface in den Heptacom\OpenAuth\Client\Contract Namensraum als Contract überführt
* RedirectBehaviour-Klasse zur Steuerung von Weiterleitungsprozessen hinzugefügt
* TokenPairFactory in den Heptacom\OpenAuth\Token\Contract Namensraum als Contract überführt
* TokenPairStruct in den Heptacom\OpenAuth\Struct Namensraum überführt und Shopware-Abhängigkeit entfernt
* UserStruct in den Heptacom\OpenAuth\Struct Namensraum überführt und Shopware-Abhängigkeit entfernt

# 2.0.0

* Namen für korrekte Administrationsanpassung geändert
* Make als Werkzeug für Automatisierte Vorgänge eingerichtet
* Lizensierungsmodell von MIT zu Apache 2.0 geändert
* Technischer Name vom Plugin angepasst um Community Store Regeln zu folgen
* Pluginkompatibilität zu einer gravierenden Änderung in 6.2.3 behoben (Issue NEXT-9240)
* Loginknöpfe sehen identisch zu anderen Knöpfen im Loginbereich aus, wenn diese fokussiert werden

# 1.0.2

* Fehlenden Menüeintrag in den Administrationseinstellungen hinzugefügt
* Fehler bei Schlüsselerneuerung behoben, wenn der Erneuerungsschlüssel leer ist

# 1.0.1

* Fehler behoben, dass das Merken von Datenbankänderungen bei Neuinstallation rückgängig gemacht wird
* Fehler beim Einloggen behoben

# 1.0.0

* Schalter für Klienten hinzugefügt um diese für die Loginmaske und Verknüpfungen einzeln zu aktivieren
* Das Verknüpfen von angemeldeten Benutzern mit einem Dienst im Benutzerprofil hinzugefügt
* Konfigurationsoberfläche in der Administration hinzugefügt
* Das Entfernen von Verknüpfungen im Benutzerprofil hinzugefügt
* Feld für eigene Klientberechtigungen hinzugefügt
* Microsoft Azure als Anbieter hinzugefügt
* Atlassian als Anbieter hinzugefügt
* Schlüsselspeicher für API Werkzeuge hinzugefügt
* API Werkzeuge zum Add authorized http client to easily access remote APIs
