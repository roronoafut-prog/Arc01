
/* ARC01 — identité de marque et textes ajoutés (Phase 1). Chargé après 01-i18n.js. */
window.ARC01 = {
  name: 'ARC01',
  slogan: 'Build Your Next Arc.',
  snow: false,            // décor neige réservé à l'événement Winter Arc
  storageKey: 'winterArc.v3', // clé conservée : aucune migration, aucune perte
  backupPrefix: 'arc01.backup.'
};
(function () {
  var add = {
    en: {
      tagline: 'Transform your life<br>into an RPG.',
      bk_title: 'Backup',
      bk_desc: 'Your progress lives only in this browser. Export it to keep a copy, or to move it to another device. Vision Board images are not included.',
      bk_export: 'Export my data',
      bk_import: 'Import a backup',
      bk_export_ok: 'Backup downloaded.',
      bk_export_err: 'Export failed on this device.',
      bk_import_confirm: 'Replace the current progress with this backup? A copy of the current state is kept in this browser first.',
      bk_import_ok: 'Backup restored. Reloading…',
      bk_import_err: 'This file is not a valid ARC01 / Winter Arc backup.'
    },
    fr: {
      tagline: 'Transforme ta vie<br>en RPG.',
      bk_title: 'Sauvegarde',
      bk_desc: 'Ta progression n’existe que dans ce navigateur. Exporte-la pour en garder une copie ou la passer sur un autre appareil. Les images du Vision Board ne sont pas incluses.',
      bk_export: 'Exporter mes données',
      bk_import: 'Importer une sauvegarde',
      bk_export_ok: 'Sauvegarde téléchargée.',
      bk_export_err: 'L’export a échoué sur cet appareil.',
      bk_import_confirm: 'Remplacer la progression actuelle par cette sauvegarde ? Une copie de l’état actuel est d’abord gardée dans ce navigateur.',
      bk_import_ok: 'Sauvegarde restaurée. Rechargement…',
      bk_import_err: 'Ce fichier n’est pas une sauvegarde ARC01 / Winter Arc valide.'
    },
    nl: {
      tagline: 'Maak van je leven<br>een RPG.',
      bk_title: 'Back-up',
      bk_desc: 'Je voortgang bestaat alleen in deze browser. Exporteer hem om een kopie te bewaren of over te zetten naar een ander toestel. Vision Board-afbeeldingen zijn niet inbegrepen.',
      bk_export: 'Mijn gegevens exporteren',
      bk_import: 'Back-up importeren',
      bk_export_ok: 'Back-up gedownload.',
      bk_export_err: 'Exporteren is mislukt op dit toestel.',
      bk_import_confirm: 'De huidige voortgang vervangen door deze back-up? Er wordt eerst een kopie van de huidige staat in deze browser bewaard.',
      bk_import_ok: 'Back-up hersteld. Herladen…',
      bk_import_err: 'Dit bestand is geen geldige ARC01 / Winter Arc-back-up.'
    }
  };
  Object.keys(add).forEach(function (l) {
    if (!window.I18N[l]) return;
    Object.keys(add[l]).forEach(function (k) { window.I18N[l][k] = add[l][k]; });
  });
  window.LANDING_TAGLINES = [window.I18N.en.tagline, window.I18N.fr.tagline, window.I18N.nl.tagline];
})();
