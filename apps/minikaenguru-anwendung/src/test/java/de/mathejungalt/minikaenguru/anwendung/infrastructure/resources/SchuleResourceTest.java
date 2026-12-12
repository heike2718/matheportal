package de.mathejungalt.minikaenguru.anwendung.infrastructure.resources;

import jakarta.inject.Inject;

import org.junit.jupiter.api.Test;

import io.quarkus.test.InjectMock;
import io.quarkus.test.common.http.TestHTTPEndpoint;
import io.quarkus.test.junit.QuarkusTest;
import io.quarkus.test.security.TestSecurity;

import org.eclipse.microprofile.rest.client.inject.RestClient;

import de.mathejungalt.minikaenguru.anwendung.domain.generated.Anmeldestatus;
import de.mathejungalt.minikaenguru.anwendung.domain.generated.Auswertungsart;
import de.mathejungalt.minikaenguru.anwendung.domain.generated.ErrorResponse;
import de.mathejungalt.minikaenguru.anwendung.domain.generated.Klasse;
import de.mathejungalt.minikaenguru.anwendung.domain.generated.KlasseDetails;
import de.mathejungalt.minikaenguru.anwendung.domain.generated.KlasseRequest;
import de.mathejungalt.minikaenguru.anwendung.domain.generated.Person;
import de.mathejungalt.minikaenguru.anwendung.domain.generated.Schule;
import de.mathejungalt.minikaenguru.anwendung.domain.generated.SchuleWettbewerbskontext;
import de.mathejungalt.minikaenguru.anwendung.domain.generated.Schulkollegium;
import de.mathejungalt.minikaenguru.anwendung.domain.generated.Schulteilnahme;
import de.mathejungalt.minikaenguru.anwendung.domain.generated.Wettbewerb;
import de.mathejungalt.minikaenguru.anwendung.domain.wettbewerb.WettbewerbService;
import de.mathejungalt.minikaenguru.anwendung.domain.wettbewerbsdurchfuehrende.UserDetails;
import de.mathejungalt.minikaenguru.anwendung.infrastructure.authprovider.AuthproviderRestClient;
import de.mathejungalt.minikaenguru.anwendung.infrastructure.test.CleanupTestDataDao;
import de.mathejungalt.minikaenguru.anwendung.infrastructure.test.TestConstants;

import io.restassured.http.ContentType;

import static io.restassured.RestAssured.given;

import static org.junit.jupiter.api.Assertions.assertAll;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;

import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@QuarkusTest
@TestHTTPEndpoint(SchuleResource.class)
public class SchuleResourceTest {

    private static final String PATH_KLASSE = "/klassen/15feb40b-553b-4209-b8c6-3cf92ba85268";

    private static final String UUID_LEHRPERSON = "412b67dc-132f-465a-a3c3-468269e866cb";

    private static final String UUID_SANDRA_SATZ = "6ed7dc4f-8ce5-4d4d-b808-f82901d09206";
    private static final String SCHULE_SANDRA_SATZ = "ZWXTMP2B";
    private static final String UUID_LEO_LEMMA_PRIVATPERSON = "13654c66-970c-40b8-8564-8173a18d41d0";

    private static final String UUID_RITA_REIHE = "c540dbeb-d7fc-48c5-bd60-f860859cc88c";
    private static final String SCHULE_RITA_REIHE = "CSS3MMX7";

    private static final String UUID_FRODO = "412b67dc-132f-465a-a3c3-468269e866cb";
    private static final String SCHULE_MIT_KLASSEN_FRODO = "R67URH8B";
    private static final String SCHULE_KLEINJENA_FRODO = "DPTWA72Y";

    @InjectMock
    @RestClient
    AuthproviderRestClient authproviderRestClient;

    @Inject
    WettbewerbService wettbewerbService;

    @Inject
    CleanupTestDataDao cleanupDao;

    @Test
    @TestSecurity(user = UUID_LEHRPERSON)
    void should_getWettbewerbskontext_work() {

        final String schuleId = SCHULE_KLEINJENA_FRODO;

        final String path = "/api/schulen/" + schuleId + "/wettbewerbskontext";

        final SchuleWettbewerbskontext result = given()
                .accept(ContentType.JSON)
                .get(path)
                .then()
                .statusCode(200)
                .and()
                .assertThat()
                .contentType(ContentType.JSON)
                .and()
                .extract()
                .as(SchuleWettbewerbskontext.class);

        final Schule schule = result.getSchule();

        assertAll(() -> assertEquals("Naumburg", schule.getOrt().getName()),
                () -> assertEquals(Anmeldestatus.MOEGLICH, result.getAnmeldestatus()),
                () -> assertEquals(1, result.getTeilnahmerefs().size()),
                () -> assertEquals(2020, result.getTeilnahmerefs().getFirst().getJahr()),
                () -> assertEquals(0, result.getKollegen().size()),
                () -> assertFalse(result.getVertragDSGVOVorhanden()));

    }

    @Test
    void should_getWettbewerbskontext_return_401() {

        final String schuleId = SCHULE_KLEINJENA_FRODO;

        final String path = "/api/schulen/" + schuleId + "/wettbewerbskontext";

        given().accept(ContentType.JSON).get(path).then().statusCode(401);

    }

    @Test
    @TestSecurity(user = UUID_LEHRPERSON)
    void should_getWettbewerbskontext_return_403() {

        final String schuleId = "2EX6DENW";
        final String path = "/api/schulen/" + schuleId + "/wettbewerbskontext";

        given().accept(ContentType.JSON).get(path).then().statusCode(403);

    }

    @Test
    @TestSecurity(user = UUID_LEHRPERSON)
    void should_getKollegen_work() {

        final String schuleId = "F7WAWNTW";
        final String path = "/api/schulen/" + schuleId + "/kollegium";

        final UserDetails userDetails = UserDetails.builder().vorname("Anna").nachname("Johanna").build();

        when(authproviderRestClient.getUserDetails(anyString(), anyString(), anyString(), anyString()))
                .thenReturn(userDetails);

        final Schulkollegium result = given()
                .accept(ContentType.JSON)
                .get(path)
                .then()
                .statusCode(200)
                .and()
                .assertThat()
                .contentType(ContentType.JSON)
                .and()
                .extract()
                .as(Schulkollegium.class);

        assertEquals(schuleId, result.getSchulkuerzel());
        assertEquals(1, result.getKollegium().size());
        assertEquals("Anna Johanna", result.getKollegium().getFirst().getFullName());
        assertEquals("F7WAWNTW", result.getKollegium().getFirst().getSchulkuerzel());
        verify(authproviderRestClient).getUserDetails(anyString(), anyString(), anyString(), anyString());

    }

    @Test
    void should_getKollegen_return_401() {
        final String schuleId = "F7WAWNTW";
        final String path = "/api/schulen/" + schuleId + "/kollegium";

        given().accept(ContentType.JSON).get(path).then().statusCode(401);

        verify(authproviderRestClient, never()).getUserDetails(anyString(), anyString(), anyString(), anyString());

    }

    @Test
    void should_getKollegen_return_403() {
        final String schuleId = "2EX6DENW";
        final String path = "/api/schulen/" + schuleId + "/kollegium";

        given().accept(ContentType.JSON).get(path).then().statusCode(401);

        verify(authproviderRestClient, never()).getUserDetails(anyString(), anyString(), anyString(), anyString());
    }

    @Test
    @TestSecurity(user = UUID_LEO_LEMMA_PRIVATPERSON)
    void should_loadAktuelleSchulteilnahme_return_400() {

        final String path = "/api/schulen/M94P3IH9M94P3IH9/kollegium";

        given().get(path).then().statusCode(400);

    }

    @Test
    void should_loadAktuelleSchulteilnahme_return_401() {

        final String path = "/api/schulen/" + SCHULE_SANDRA_SATZ + "/aktuelle-teilnahme";

        given().get(path).then().statusCode(401);

    }

    @Test
    @TestSecurity(user = UUID_SANDRA_SATZ)
    void should_loadAktuelleSchulteilnahme_return_403_when_nicht_meine_schule() {

        final String schuleId = "M94P3IH9";
        final String path = "/api/schulen/" + schuleId + "/aktuelle-teilnahme";

        given().get(path).then().statusCode(403);

    }

    @Test
    @TestSecurity(user = UUID_LEO_LEMMA_PRIVATPERSON)
    void should_loadAktuelleSchulteilnahme_return_403_when_privatperson() {

        final String schuleId = "M94P3IH9";
        final String path = "/api/schulen/" + schuleId + "/aktuelle-teilnahme";

        given().get(path).then().statusCode(403);

    }

    @Test
    @TestSecurity(user = UUID_RITA_REIHE)
    void should_loadAktuelleSchulteilnahme_return_404_when_nicht_angemeldet() {

        final String path = "/api/schulen/" + SCHULE_RITA_REIHE + "/aktuelle-teilnahme";

        given().get(path).then().statusCode(404);

    }

    @Test
    void should_anmelden_return_401() {

        // arrange
        final String path = "/api/schulen/" + SCHULE_SANDRA_SATZ + "/aktuelle-teilnahme";
        final Auswertungsart auswertungsart = Auswertungsart.OFFLINE;

        given().queryParam("auswertungsart", auswertungsart).post(path).then().statusCode(401);
    }

    @Test
    @TestSecurity(user = UUID_SANDRA_SATZ)
    void should_anmelden_return_403_when_nicht_meine_schule() {

        // arrange
        final String schuleId = "M94P3IH9";
        final String path = "/api/schulen/" + schuleId + "/aktuelle-teilnahme";

        final Auswertungsart auswertungsart = Auswertungsart.OFFLINE;

        given().queryParam("auswertungsart", auswertungsart).post(path).then().statusCode(403);
    }

    @Test
    @TestSecurity(user = UUID_LEO_LEMMA_PRIVATPERSON)
    void should_anmelden_return_403_when_privatperson() {

        // arrange
        final String schuleId = "M94P3IH9";
        final String path = "/api/schulen/" + schuleId + "/aktuelle-teilnahme";
        final Auswertungsart auswertungsart = Auswertungsart.OFFLINE;

        given().queryParam("auswertungsart", auswertungsart).post(path).then().statusCode(403);
    }

    @Test
    @TestSecurity(user = UUID_SANDRA_SATZ)
    void should_anmelden_return_400_when_kuerzel_invalid() {

        // arrange
        final String schuleId = "ZWXTMP2BZWXTMP2B";
        final String path = "/api/schulen/" + schuleId + "/aktuelle-teilnahme";
        final Auswertungsart auswertungsart = Auswertungsart.OFFLINE;

        given()
                .queryParam("auswertungsart", auswertungsart)
                .post(path)
                .then()
                .statusCode(400)
                .and()
                .extract()
                .as(ErrorResponse.class);
    }

    @Test
    @TestSecurity(user = UUID_SANDRA_SATZ)
    void should_anmelden_return_400_when_auswertungsart_fehlt() {

        final String path = "/api/schulen/" + SCHULE_SANDRA_SATZ + "/aktuelle-teilnahme";

        given().post(path).then().statusCode(400).and().extract().as(ErrorResponse.class);
    }

    @Test
    @TestSecurity(user = UUID_SANDRA_SATZ)
    void should_anmelden_work_once() {

        // arrange
        final String path = "/api/schulen/" + SCHULE_SANDRA_SATZ + "/aktuelle-teilnahme";
        final UserDetails userDetails = UserDetails.builder().vorname("Anna").nachname("Johanna").build();

        when(authproviderRestClient.getUserDetails(anyString(), anyString(), anyString(), anyString()))
                .thenReturn(userDetails);

        final Auswertungsart auswertungsart = Auswertungsart.OFFLINE;

        final Wettbewerb aktuellerWettbewerb = wettbewerbService.loadAktuellenWettbewerb();

        try {
            final Schulteilnahme teilnahme = given()
                    .queryParam("auswertungsart", auswertungsart)
                    .post(path)
                    .then()
                    .statusCode(201)
                    .and()
                    .extract()
                    .as(Schulteilnahme.class);

            // assert
            assertAll(() -> assertNotNull(teilnahme),
                    () -> assertEquals(SCHULE_SANDRA_SATZ, teilnahme.getSchule().getKuerzel()),
                    () -> assertEquals(aktuellerWettbewerb.getJahr(), teilnahme.getJahr()),
                    () -> assertEquals(Auswertungsart.OFFLINE, teilnahme.getAuswertungsart()),
                    () -> assertNull(teilnahme.getAngemeldetDurch()),
                    () -> assertEquals(0, teilnahme.getAnzahlKinder()),
                    () -> assertEquals(0, teilnahme.getAnzahlKlassen()),
                    () -> assertEquals(0, teilnahme.getAnzahlLoesungszettel()),
                    () -> assertNotNull(teilnahme.getAngemeldetAm()));

            final Schulteilnahme aktuelleTeilnahme = given()
                    .get(path)
                    .then()
                    .statusCode(200)
                    .and()
                    .extract()
                    .as(Schulteilnahme.class);

            assertAll(() -> assertNotNull(aktuelleTeilnahme),
                    () -> assertEquals(SCHULE_SANDRA_SATZ, aktuelleTeilnahme.getSchule().getKuerzel()),
                    () -> assertEquals(aktuellerWettbewerb.getJahr(), aktuelleTeilnahme.getJahr()),
                    () -> assertEquals(Auswertungsart.OFFLINE, teilnahme.getAuswertungsart()),
                    () -> assertNull(aktuelleTeilnahme.getAngemeldetDurch()),
                    () -> assertEquals(0, aktuelleTeilnahme.getAnzahlKinder()),
                    () -> assertEquals(0, aktuelleTeilnahme.getAnzahlKlassen()),
                    () -> assertEquals(0, aktuelleTeilnahme.getAnzahlLoesungszettel()),
                    () -> assertNotNull(aktuelleTeilnahme.getAngemeldetAm()));

            final Person person = given()
                    .get(path + "/anmeldende-person")
                    .then()
                    .statusCode(200)
                    .and()
                    .extract()
                    .as(Person.class);

            assertAll(() -> assertEquals("Anna Johanna", person.getFullName()),
                    () -> assertEquals(SCHULE_SANDRA_SATZ, person.getSchulkuerzel()),
                    () -> verify(authproviderRestClient)
                            .getUserDetails(anyString(), anyString(), anyString(), anyString()));

            final ErrorResponse errorResponse = given()
                    .queryParam("auswertungsart", auswertungsart)
                    .post(path)
                    .then()
                    .statusCode(409)
                    .and()
                    .extract()
                    .as(ErrorResponse.class);

            // assert
            assertAll(() -> assertNotNull(errorResponse),
                    () -> assertEquals("Die Schule ist bereits zum aktuellen Wettbewerb angemeldet.",
                            errorResponse.getMessage()));

        } finally {
            cleanupDao.deleteTeilnahme(SCHULE_SANDRA_SATZ, aktuellerWettbewerb.getJahr());
        }

    }

    @Test
    @TestSecurity(user = "412b67dc-132f-465a-a3c3-468269e866cb")
    void test_loadAktuelleTeilnahme() {

        final String path = "/api/schulen/" + SCHULE_MIT_KLASSEN_FRODO + "/aktuelle-teilnahme";

        given().get(path).then().statusCode(200).and().extract().as(Schulteilnahme.class);
    }

    @Test
    @TestSecurity(user = UUID_SANDRA_SATZ)
    void should_loadAnmeldendePerson_return_400() {

        final String schuleId = "KURZEL_MIT_UNTERSTRICH";
        final String path = "/api/schulen/" + schuleId + "/aktuelle-teilnahme/anmeldende-person";

        given().get(path).then().statusCode(400);

        verify(authproviderRestClient, never()).getUserDetails(anyString(), anyString(), anyString(), anyString());
    }

    @Test
    void should_loadAnmeldendePerson_return_401() {

        final String path = "/api/schulen/" + SCHULE_SANDRA_SATZ + "/aktuelle-teilnahme/anmeldende-person";

        given().get(path).then().statusCode(401);

        verify(authproviderRestClient, never()).getUserDetails(anyString(), anyString(), anyString(), anyString());
    }

    @Test
    @TestSecurity(user = UUID_LEO_LEMMA_PRIVATPERSON)
    void should_loadAnmeldendePerson_return_403_when_privatperson() {

        final String path = "/api/schulen/" + SCHULE_SANDRA_SATZ + "/aktuelle-teilnahme/anmeldende-person";

        given().get(path).then().statusCode(403);

        verify(authproviderRestClient, never()).getUserDetails(anyString(), anyString(), anyString(), anyString());
    }

    @Test
    @TestSecurity(user = UUID_SANDRA_SATZ)
    void should_loadAnmeldendePerson_return_403_when_nicht_erlaubte_schule() {

        final String path = "/api/schulen/" + SCHULE_RITA_REIHE + "/aktuelle-teilnahme/anmeldende-person";

        given().get(path).then().statusCode(403);

        verify(authproviderRestClient, never()).getUserDetails(anyString(), anyString(), anyString(), anyString());
    }

    @Test
    @TestSecurity(user = UUID_RITA_REIHE)
    void should_loadAnmeldendePerson_return_404_when_schule_nicht_angemeldet() {

        final String path = "/api/schulen/" + SCHULE_RITA_REIHE + "/aktuelle-teilnahme/anmeldende-person";

        given().get(path).then().statusCode(404);

        verify(authproviderRestClient, never()).getUserDetails(anyString(), anyString(), anyString(), anyString());
    }

    @Test
    @TestSecurity(user = UUID_FRODO)
    void should_loadKlassen_return_400() {

        final String schuleId = "ÜÜÜ";
        final String path = "/api/schulen/" + schuleId + "/klassen";

        final ErrorResponse errorResponse = given()
                .get(path)
                .then()
                .statusCode(400)
                .and()
                .extract()
                .as(ErrorResponse.class);

        assertEquals(TestConstants.EXPECTED_BAD_REQUEST_MESSAGE, errorResponse.getMessage());

    }

    @Test
    void should_loadKlassen_return_401() {

        final String path = "/api/schulen/" + SCHULE_RITA_REIHE + "/klassen";

        given().get(path).then().statusCode(401);

    }

    @Test
    @TestSecurity(user = UUID_FRODO)
    void should_loadKlassen_return_403() {

        final String path = "/api/schulen/" + SCHULE_RITA_REIHE + "/klassen";

        given().get(path).then().statusCode(403);

    }

    @Test
    @TestSecurity(user = UUID_FRODO)
    void should_nichtVorhandeneKlasseLaden_return_404() {

        String path = "/api/schulen/" + SCHULE_MIT_KLASSEN_FRODO + "/klassen/bcbeb52a-4760-4e07-85e7-5ace55669965";

        given().get(path).then().statusCode(404);

    }

    @Test
    @TestSecurity(user = UUID_FRODO)
    void should_nichtVorhandeneKlasseUmbenennen_return_404() {

        String path = "/api/schulen/" + SCHULE_MIT_KLASSEN_FRODO + "/klassen/bcbeb52a-4760-4e07-85e7-5ace55669965";
        KlasseRequest klasseNichtVorhandenRequest = new KlasseRequest().name("Elsterklasse").version(2);

        given().contentType(ContentType.JSON).body(klasseNichtVorhandenRequest).put(path).then().statusCode(404);

    }

    @Test
    @TestSecurity(user = UUID_FRODO)
    void should_nichtVorhandeneKlasseLoeschen_return_204() {

        String path = "/api/schulen/" + SCHULE_MIT_KLASSEN_FRODO + "/klassen/bcbeb52a-4760-4e07-85e7-5ace55669965";

        given().delete(path).then().statusCode(204);

    }

    @Test
    @TestSecurity(user = UUID_FRODO)
    void complete_test_klassen_laden_anlegen_aendern_loeschen() {

        // erste Klasse anlegen
        final String path = "/api/schulen/" + SCHULE_MIT_KLASSEN_FRODO + "/klassen";
        KlasseRequest klasseRequestTuxklasse = new KlasseRequest().name("Tuxklasse").version(0);

        Klasse tuxklasse = given()
                .contentType(ContentType.JSON)
                .body(klasseRequestTuxklasse)
                .post(path)
                .then()
                .statusCode(201)
                .and()
                .extract()
                .as(Klasse.class);

        assertAll(() -> assertNotNull(tuxklasse.getUuid()),
                () -> assertEquals(SCHULE_MIT_KLASSEN_FRODO, tuxklasse.getSchulkuerzel()),
                () -> assertEquals("Tuxklasse", tuxklasse.getName()));

        final String uuidTuxklasse = tuxklasse.getUuid();

        // klasse ein zweites Mal anlegen
        final ErrorResponse errorResponse = given()
                .contentType(ContentType.JSON)
                .body(klasseRequestTuxklasse)
                .post(path)
                .then()
                .statusCode(409)
                .and()
                .extract()
                .as(ErrorResponse.class);

        assertEquals("In dieser Schule gibt es bereits eine Klasse gleichen Namens.", errorResponse.getMessage());

        // zweite Klasse anlegen
        KlasseRequest klasseRequestFuchsklasse = new KlasseRequest().name("Fuchsklasse").version(0);

        given().contentType(ContentType.JSON).body(klasseRequestFuchsklasse).post(path).then().statusCode(201);

        // alle Klassen laden
        Klasse[] klassen = given().get(path).then().statusCode(200).and().extract().as(Klasse[].class);

        assertAll(() -> assertEquals(2, klassen.length), () -> assertEquals("Fuchsklasse", klassen[0].getName()),
                () -> assertEquals(SCHULE_MIT_KLASSEN_FRODO, klassen[0].getSchulkuerzel()),
                () -> assertEquals("Tuxklasse", klassen[1].getName()),
                () -> assertEquals(SCHULE_MIT_KLASSEN_FRODO, klassen[1].getSchulkuerzel()));

        // erste klasse laden
        final KlasseDetails tuxklasseLoaded = given()
                .get(path + "/" + uuidTuxklasse)
                .then()
                .statusCode(200)
                .and()
                .extract()
                .as(KlasseDetails.class);

        assertAll(() -> assertEquals("Tuxklasse", tuxklasseLoaded.getName()),
                () -> assertEquals(uuidTuxklasse, tuxklasseLoaded.getUuid()),
                () -> assertEquals(0, tuxklasseLoaded.getKinder().size()));

        // erste Klasse umbenennen - UK
        KlasseRequest renameTuxklasseToFuchsklasse = new KlasseRequest().name("Fuchsklasse").version(0);
        final ErrorResponse errorResponseRename = given()
                .contentType(ContentType.JSON)
                .body(renameTuxklasseToFuchsklasse)
                .put(path + "/" + uuidTuxklasse)
                .then()
                .statusCode(409)
                .and()
                .extract()
                .as(ErrorResponse.class);

        assertEquals("In dieser Schule gibt es bereits eine Klasse gleichen Namens.", errorResponseRename.getMessage());

        // erste Klasse umbenennen
        KlasseRequest renameTuxklasseToLuchsklasse = new KlasseRequest().name("Luchsklasse").version(0);
        final Klasse luchsKlasse = given()
                .contentType(ContentType.JSON)
                .body(renameTuxklasseToLuchsklasse)
                .put(path + "/" + uuidTuxklasse)
                .then()
                .statusCode(200)
                .and()
                .extract()
                .as(Klasse.class);

        assertAll(() -> assertEquals("Luchsklasse", luchsKlasse.getName()),
                () -> assertEquals(uuidTuxklasse, luchsKlasse.getUuid()));

        // erste Klasse umbenennen mit veralteter Version
        KlasseRequest renameOlderVersionTuxklasse = new KlasseRequest().name("Entenklasse").version(0);
        final ErrorResponse errorResponse2 = given()
                .contentType(ContentType.JSON)
                .body(renameOlderVersionTuxklasse)
                .put(path + "/" + uuidTuxklasse)
                .then()
                .statusCode(409)
                .and()
                .extract()
                .as(ErrorResponse.class);

        assertEquals("Die Klasse wurde in der Zwischenzeit geändert.", errorResponse2.getMessage());

        // erste Klasse löschen
        given().delete(path + "/" + uuidTuxklasse).then().statusCode(204);

        // alle Klassen laden
        Klasse[] klassenNachDemLoeschenDerErstenKlasse = given()
                .get(path)
                .then()
                .statusCode(200)
                .and()
                .extract()
                .as(Klasse[].class);

        assertAll(() -> assertEquals(1, klassenNachDemLoeschenDerErstenKlasse.length),
                () -> assertEquals("Fuchsklasse", klassen[0].getName()),
                () -> assertEquals(SCHULE_MIT_KLASSEN_FRODO, klassen[0].getSchulkuerzel()));

        // alle klassen löschen
        given().delete(path).then().statusCode(204);

        // nochmal lesen
        Klasse[] klassenNachLoeschen = given().get(path).then().statusCode(200).and().extract().as(Klasse[].class);

        assertEquals(0, klassenNachLoeschen.length);

        // alle Klassen löschen ist idempotent
        given().delete(path).then().statusCode(204);
    }

    @Test
    @TestSecurity(user = UUID_FRODO)
    void should_klasseAnlegen_return_400() {

        final String path = "/api/schulen/" + SCHULE_MIT_KLASSEN_FRODO + "/klassen";
        KlasseRequest klasseRequest = new KlasseRequest().name("Лисы").version(0);

        final ErrorResponse errorResponse = given()
                .contentType(ContentType.JSON)
                .body(klasseRequest)
                .post(path)
                .then()
                .statusCode(400)
                .and()
                .extract()
                .as(ErrorResponse.class);

        assertEquals(TestConstants.EXPECTED_BAD_REQUEST_MESSAGE, errorResponse.getMessage());
    }

    @Test
    void should_klasseAnlegen_return_401() {
        final String path = "/api/schulen/" + SCHULE_MIT_KLASSEN_FRODO + "/klassen";
        KlasseRequest klasseRequest = new KlasseRequest().name("Füchse").version(0);

        given().contentType(ContentType.JSON).body(klasseRequest).post(path).then().statusCode(401);
    }

    @Test
    @TestSecurity(user = UUID_FRODO)
    void should_klasseAnlegen_return_403() {

        final String path = "/api/schulen/" + SCHULE_RITA_REIHE + "/klassen";
        KlasseRequest klasseRequest = new KlasseRequest().name("Füchse").version(0);

        given().contentType(ContentType.JSON).body(klasseRequest).post(path).then().statusCode(403);
    }

    @Test
    @TestSecurity(user = UUID_FRODO)
    void should_alleKlassenLoeschen_return_400() {

        final String path = "/api/schulen/ÜÜÜ/klassen";

        final ErrorResponse errorResponse = given()
                .delete(path)
                .then()
                .statusCode(400)
                .and()
                .extract()
                .as(ErrorResponse.class);

        assertEquals(TestConstants.EXPECTED_BAD_REQUEST_MESSAGE, errorResponse.getMessage());
    }

    @Test
    void should_alleKlassenLoeschen_return_401() {
        final String path = "/api/schulen/" + SCHULE_MIT_KLASSEN_FRODO + "/klassen";
        given().delete(path).then().statusCode(401);
    }

    @Test
    @TestSecurity(user = UUID_FRODO)
    void should_alleKlassenLoeschen_return_403() {
        final String path = "/api/schulen/" + SCHULE_RITA_REIHE + "/klassen";
        given().delete(path).then().statusCode(403);
    }

    @Test
    @TestSecurity(user = UUID_FRODO)
    void should_loadKlasse_return_400() {

        final String path = "/api/schulen/" + SCHULE_MIT_KLASSEN_FRODO + "/klassen/ÜÜÜÜ";

        given().get(path).then().statusCode(400);

    }

    @Test
    void should_loadKlasse_return_401() {

        final String path = "/api/schulen/" + SCHULE_MIT_KLASSEN_FRODO + PATH_KLASSE;
        given().get(path).then().statusCode(401);

    }

    @Test
    @TestSecurity(user = UUID_FRODO)
    void should_loadKlasse_return_403() {
        final String path = "/api/schulen/" + SCHULE_RITA_REIHE + PATH_KLASSE;
        given().get(path).then().statusCode(403);
    }

    @Test
    @TestSecurity(user = UUID_FRODO)
    void should_klasseAendern_return_400() {

        final String path = "/api/schulen/" + SCHULE_MIT_KLASSEN_FRODO + PATH_KLASSE;
        final KlasseRequest klasseRequest = new KlasseRequest().name("Лисы").version(0);
        given().contentType(ContentType.JSON).body(klasseRequest).put(path).then().statusCode(400);
    }

    @Test
    void should_klasseAendern_return_401() {

        final String path = "/api/schulen/" + SCHULE_RITA_REIHE + PATH_KLASSE;
        final KlasseRequest klasseRequest = new KlasseRequest().name("Elsterklasse").version(0);
        given().contentType(ContentType.JSON).body(klasseRequest).put(path).then().statusCode(401);
    }

    @Test
    @TestSecurity(user = UUID_FRODO)
    void should_klasseAendern_return_403() {

        final String path = "/api/schulen/" + SCHULE_RITA_REIHE + PATH_KLASSE;
        final KlasseRequest klasseRequest = new KlasseRequest().name("Elsterklasse").version(0);

        given().contentType(ContentType.JSON).body(klasseRequest).put(path).then().statusCode(403);

    }

    @Test
    @TestSecurity(user = UUID_FRODO)
    void should_klasseLoeschen_return_400() {

        final String path = "/api/schulen/" + SCHULE_RITA_REIHE + "/klassen/ÜÜÜ";

        given().delete(path).then().statusCode(400);

    }

    @Test
    void should_klasseLoeschen_return_401() {
        final String path = "/api/schulen/" + SCHULE_RITA_REIHE + PATH_KLASSE;
        given().delete(path).then().statusCode(401);
    }

    @Test
    @TestSecurity(user = UUID_FRODO)
    void should_klasseLoeschen_return_403() {
        final String path = "/api/schulen/" + SCHULE_RITA_REIHE + PATH_KLASSE;
        given().delete(path).then().statusCode(403);
    }

}
