import React, { useEffect, useState } from 'react';
import type { LegalTab } from '../game/types';
import { ShieldCheckIcon, TrashIcon, XIcon } from './Icons';

interface LegalModalProps {
  isOpen: boolean;
  initialTab?: LegalTab;
  onClose: () => void;
  onClearData: () => void;
}

const TABS: { id: LegalTab; label: string }[] = [
  { id: 'about', label: 'Tietoa pelistä' },
  { id: 'privacy', label: 'Tietosuojaseloste' },
  { id: 'tos', label: 'Käyttöehdot' },
  { id: 'copyright', label: 'Tekijänoikeus' },
  { id: 'disclaimer', label: 'Vastuu' },
];

export const LegalModal: React.FC<LegalModalProps> = ({
  isOpen,
  initialTab = 'about',
  onClose,
  onClearData,
}) => {
  const [activeTab, setActiveTab] = useState<LegalTab>(initialTab);
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    setActiveTab(initialTab);
    setConfirmClear(false);
  }, [initialTab, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[88dvh] w-full max-w-xl flex-col rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheckIcon className="h-5 w-5 text-[var(--accent-primary)]" />
            <h2
              id="legal-modal-title"
              className="font-display text-xl font-bold text-[var(--text-primary)]"
            >
              Tiedot ja säännöt
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Sulje ikkuna"
            className="tactile-btn inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:brightness-95"
          >
            <XIcon className="h-5 w-5" />
          </button>
        </div>

        <div
          role="tablist"
          aria-label="Säännöt ja tietosuoja"
          className="flex gap-1.5 overflow-x-auto border-b border-[var(--border-hairline)] px-5 py-2.5"
        >
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`tactile-btn min-h-[42px] rounded-xl px-3.5 py-1.5 text-base font-semibold whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="allow-select flex-1 overflow-y-auto px-5 py-4 text-base leading-relaxed text-[var(--text-primary)] space-y-4">
          {activeTab === 'about' && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-[var(--accent-primary)]/25 bg-[var(--accent-primary-soft)] px-4 py-3.5 space-y-1">
                <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                  Tietoa pelistä
                </h3>
                <p className="text-sm sm:text-base text-[var(--text-primary)]">
                  Tunnetutka on tunne- ja sovittelutaitojen harjoittelupeli lapsille,
                  perheille ja kouluille.
                </p>
              </div>

              <section className="space-y-1.5">
                <h4 className="font-display text-base font-bold text-[var(--text-primary)]">
                  1. Pelin tarkoitus ja kohderyhmä
                </h4>
                <p className="text-[var(--text-muted)]">
                  Tunnetutka on suunnattu noin <strong>6–10-vuotiaille lapsille</strong>.
                  Pelin tavoitteena on tukea lasta tunnistamaan omia ja toisten tunteita
                  sekä harjoittelemaan riitatilanteiden rauhallista selvittämistä. Peli
                  on suunniteltu yhteiseksi keskusteluvälineeksi kotona vanhempien
                  kanssa sekä varhaiskasvatuksessa, esiopetuksessa ja alakoulun
                  alkuopetuksessa.
                </p>
              </section>

              <section className="space-y-2">
                <h4 className="font-display text-base font-bold text-[var(--text-primary)]">
                  2. Pedagoginen tausta
                </h4>
                <p className="text-[var(--text-muted)]">
                  Pelin sisältö pohjautuu tunne- ja vuorovaikutuskasvatuksen sekä
                  koulujen vertaissovittelun keskeisiin periaatteisiin:
                </p>
                <ul className="space-y-2 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3.5 text-[var(--text-muted)]">
                  <li>
                    <strong className="text-[var(--text-primary)]">Tunnetaidot:</strong>{' '}
                    tunteiden tunnistaminen ilmeistä, kehon tuntemuksista ja arjen
                    tilanteista sekä ymmärrys siitä, että samassa hetkessä voi tuntua
                    useampi tunne yhtä aikaa.
                  </li>
                  <li>
                    <strong className="text-[var(--text-primary)]">
                      Empatia ja tarpeet tunteiden takana:
                    </strong>{' '}
                    sen oivaltaminen, että huudon tai kiukun taustalla on usein jokin
                    tärkeä tarve — esimerkiksi halu kuulua joukkoon, tulla kuulluksi tai
                    saada työrauha.
                  </li>
                  <li>
                    <strong className="text-[var(--text-primary)]">
                      Sovittelu ja rakentava vuorovaikutus:
                    </strong>{' '}
                    rauhallinen havainnointi ilman syyttelyä, omasta kokemuksesta
                    kertominen (minä-viestit) sekä yhteisten ja reilujen sopimusten
                    etsiminen.
                  </li>
                </ul>
              </section>

              <section className="space-y-1.5">
                <h4 className="font-display text-base font-bold text-[var(--text-primary)]">
                  3. Miten peliä käytetään?
                </h4>
                <div className="rounded-2xl border border-[var(--accent-secondary)]/35 bg-[var(--accent-secondary-soft)] px-4 py-3 text-[var(--text-primary)] space-y-1.5">
                  <p>
                    <strong>Suositus aikuiselle:</strong> Pelatkaa tarinoita yhdessä ja
                    keskustelkaa tilanteista rauhassa. Kysy lapselta esimerkiksi:
                    <em> «Miltä sinusta olisi tuntunut tässä tilanteessa?»</em> tai{' '}
                    <em>«Mitä muuta hahmot olisivat voineet sanoa?»</em>
                  </p>
                  <p className="text-sm sm:text-base text-[var(--text-muted)]">
                    Oikeassa elämässä riitoihin ei ole yhtä ainoaa oikeaa tai
                    kaavamaista vastausta. Peli toimii keskustelun avaajana ja
                    harjoittelun tukena. Jos kyseessä on kiusaaminen tai iso ristiriita,
                    tarvitaan aina aikuisen apua.
                  </p>
                </div>
              </section>

              <section className="space-y-1.5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-4 py-3.5">
                <h4 className="font-display text-base font-bold text-[var(--text-primary)]">
                  4. Tekijä ja palaute
                </h4>
                <p className="text-[var(--text-muted)]">
                  Tekijä:{' '}
                  <strong className="text-[var(--text-primary)]">
                    Olga Hiltunen
                  </strong>
                  <br />
                  Palaute ja yhteydenotot:{' '}
                  <a
                    href="mailto:olga.hiltunen@gmail.com"
                    className="font-bold text-[var(--accent-primary)] hover:underline"
                  >
                    olga.hiltunen@gmail.com
                  </a>
                </p>
                <p className="text-sm text-[var(--text-muted)]">
                  Otan mielelläni vastaan kehitysehdotuksia ja palautetta
                  vanhemmilta, opettajilta ja kasvatusalan ammattilaisilta.
                </p>
              </section>
            </div>
          )}

          {activeTab === 'tos' && (
            <>
              <h3 className="font-display text-lg font-bold">Käyttöehdot</h3>
              <p className="text-[var(--text-muted)]">
                Tunnetutka on peli 7–10-vuotiaille lapsille. Peli opettaa tunteita ja
                sopimista.
              </p>
              <p className="text-[var(--text-muted)]">
                <strong>Pelin käyttö:</strong> Peli on tehty kotiin ja kouluun. Peliä ei
                saa kopioida tai myydä ilman lupaa. Koodia ei saa purkaa tai kopioida.
              </p>
              <p className="text-[var(--text-muted)]">
                <strong>Apua riitaan:</strong> Peli auttaa puhumaan tunteista. Jos riita on
                iso tai joku kiusaa, pyydä aina apua aikuiselta.
              </p>
            </>
          )}

          {activeTab === 'privacy' && (
            <div className="space-y-4">
              <div className="space-y-1">
                <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                  Tietosuojaseloste
                </h3>
                <p className="text-sm text-[var(--text-muted)]">
                  EU:n yleinen tietosuoja-asetus (GDPR) ja Suomen tietosuojalaki
                </p>
              </div>

              <section className="space-y-1">
                <h4 className="font-display text-base font-bold text-[var(--text-primary)]">
                  1. Rekisterinpitäjä ja yhteystiedot
                </h4>
                <p className="text-[var(--text-muted)]">
                  Palvelusta vastaa:{' '}
                  <strong className="text-[var(--text-primary)]">
                    Olga Hiltunen
                  </strong>
                  <br />
                  Sähköposti:{' '}
                  <a
                    href="mailto:olga.hiltunen@gmail.com"
                    className="font-bold text-[var(--accent-primary)] hover:underline"
                  >
                    olga.hiltunen@gmail.com
                  </a>
                </p>
                <p className="text-[var(--text-muted)]">
                  Voit ottaa yhteyttä yllä olevaan osoitteeseen kaikissa
                  tietosuojaan tai sovelluksen käyttöön liittyvissä kysymyksissä.
                </p>
              </section>

              <section className="space-y-1">
                <h4 className="font-display text-base font-bold text-[var(--text-primary)]">
                  2. Mitä tietoja keräämme?
                </h4>
                <p className="text-[var(--text-muted)]">
                  <strong>Emme kerää henkilötietoja lainkaan.</strong> Sovellus
                  toimii kokonaan käyttäjän omassa selaimessa (client-side), eikä se
                  vaadi rekisteröitymistä tai kirjautumista.
                </p>
                <p className="text-[var(--text-muted)]">
                  Emme kerää nimiä, sähköpostiosoitteita, IP-osoitteita tai
                  sijaintitietoja. Lasten valintoja, kirjoittamia tekstejä tai
                  sovitteluvastauksia ei lähetetä ulkopuolisille palvelimille, eikä
                  sovelluksessa ole käytössä kolmannen osapuolen analytiikkaa tai
                  mainosseurantaa.
                </p>
              </section>

              <section className="space-y-1">
                <h4 className="font-display text-base font-bold text-[var(--text-primary)]">
                  3. Evästeet ja paikallinen tallennus (localStorage)
                </h4>
                <p className="text-[var(--text-muted)]">
                  Sovellus ei käytä seuranta- tai mainosevästeitä. Pelin toimintaa
                  varten selain tallentaa ainoastaan käyttäjän omalle laitteelle
                  (selaimen <code>localStorage</code>-muistiin) seuraavat tiedot:
                </p>
                <ul className="list-disc pl-5 text-[var(--text-muted)] space-y-1">
                  <li>pelissä ansaitut tarrat (eteneminen)</li>
                  <li>ääniasetuksen (äänet päällä tai mykistetty)</li>
                  <li>
                    käyttäjän itse tallentamat «Oma riita» -merkinnät, jos
                    toimintoa käytetään
                  </li>
                </ul>
                <p className="text-[var(--text-muted)]">
                  Tiedot pysyvät ainoastaan tällä laitteella, eikä tekijällä ole
                  niihin pääsyä. Voit poistaa kaikki paikalliset tiedot milloin
                  tahansa alla olevasta painikkeesta tai tyhjentämällä selaimen
                  sivustotiedot.
                </p>
              </section>

              <section className="space-y-1">
                <h4 className="font-display text-base font-bold text-[var(--text-primary)]">
                  4. Lasten yksityisyyden suoja
                </h4>
                <p className="text-[var(--text-muted)]">
                  Tunnetutka on suunniteltu erityisesti 6–10-vuotiaille lapsille
                  käytettäväksi kotona, päiväkodissa ja koulussa. Koska sovellus ei
                  kerää, tallenna palvelimelle tai jaa mitään henkilötietoja, lapsi
                  voi harjoitella tunne- ja sovittelutaitoja turvallisesti
                  yksityisyytensä säilyttäen.
                </p>
                <p className="text-[var(--text-muted)]">
                  Jos sovellukseen kirjoitetaan omia muistiinpanoja («Oma riita» tai
                  kahden pelaajan sovittelu), suosittelemme käyttämään pelkkiä
                  etunimiä tai lempinimiä. Vanhempi, opettaja tai lapsi voi poistaa
                  laitteelle tallennetut merkinnät heti käytön jälkeen.
                </p>
              </section>

              <div className="pt-2">
                {!confirmClear ? (
                  <button
                    type="button"
                    onClick={() => setConfirmClear(true)}
                    className="tactile-btn inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-[var(--accent-danger)] px-4 py-2 text-base font-bold text-[var(--accent-danger)] hover:bg-[var(--accent-danger-soft)]"
                  >
                    <TrashIcon className="h-4 w-4" />
                    <span>Poista kaikki laitteelle tallennetut tiedot</span>
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[var(--accent-danger)] bg-[var(--accent-danger-soft)] p-3">
                    <span className="text-sm font-semibold text-[var(--text-primary)]">
                      Haluatko poistaa tarrat, ääniasetuksen ja tallennetut
                      merkinnät tästä selaimesta?
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onClearData();
                        setConfirmClear(false);
                      }}
                      className="tactile-btn min-h-[40px] rounded-xl bg-[var(--accent-danger)] px-3.5 py-1.5 text-sm font-bold text-white"
                    >
                      Kyllä, poista
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClear(false)}
                      className="tactile-btn min-h-[40px] rounded-xl bg-[var(--bg-surface)] px-3.5 py-1.5 text-sm font-bold text-[var(--text-primary)]"
                    >
                      Peruuta
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'copyright' && (
            <>
              <h3 className="font-display text-lg font-bold">Tekijänoikeus</h3>
              <p className="text-[var(--text-muted)]">
                © 2026 Olga Hiltunen — Tunnetutka (Sovittelupeli). Kaikki oikeudet
                pidätetään.
              </p>
              <p className="text-[var(--text-muted)]">
                Kaikki hahmot, kuvat ja tarinat kuuluvat pelin tekijälle. Niitä ei saa
                kopioida tai jakaa ilman lupaa.
              </p>
            </>
          )}

          {activeTab === 'disclaimer' && (
            <>
              <h3 className="font-display text-lg font-bold">Vastuu</h3>
              <p className="text-[var(--text-muted)]">
                Peli toimii sellaisena kuin se on. Emme anna takuuta siitä, että peli
                toimii aina ilman katkoja.
              </p>
              <p className="text-[var(--text-muted)]">
                Tekijä ei vastaa vahingoista, jos laitteen muistissa olevat tarrat
                katoavat.
              </p>
            </>
          )}
        </div>

        <div className="border-t border-[var(--border-hairline)] px-5 py-3 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="tactile-btn min-h-[46px] rounded-xl bg-[var(--accent-primary)] px-5 py-2 text-base font-bold text-white hover:bg-[var(--accent-primary-hover)]"
          >
            Sulje
          </button>
        </div>
      </div>
    </div>
  );
};
