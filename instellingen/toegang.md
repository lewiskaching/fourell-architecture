# De klant leest mee, maar schrijft nooit

Voor de begeleider. Nagekeken in de GitHub-documentatie op 24 december 2026.

## Waarom een organisatie nodig is

Onder een persoonlijk GitHub-account krijgt een uitgenodigde klant bij een privé-repository [altijd ook schrijfrecht](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/repository-access-and-collaboration/permission-levels-for-a-personal-account-repository). Alleen lezen bestaat daar niet. In een GitHub-organisatie bestaat [de rol Read](https://docs.github.com/en/organizations/managing-user-access-to-your-organizations-repositories/managing-repository-roles/repository-roles-for-an-organization) wel. Nodig een klant dus nooit uit zolang de repository onder een persoonlijk account staat.

## Eén keer inrichten

1. Maak een GitHub-organisatie. Het gratis abonnement is genoeg. Een externe lezer kost daar [geen betaalde plek](https://docs.github.com/en/organizations/managing-user-access-to-your-organizations-repositories/managing-outside-collaborators/adding-outside-collaborators-to-repositories-in-your-organization).
2. [Zet de repository over](https://docs.github.com/en/repositories/creating-and-managing-repositories/transferring-a-repository) naar die organisatie. Oude adressen verwijzen door.
3. Controleer onder **Settings → Member privileges** dat **Allow forking of private repositories** [uit staat](https://docs.github.com/en/organizations/managing-organization-settings/managing-the-forking-policy-for-your-organization). Dat is de standaard bij een nieuwe organisatie.

## Per klant

1. Laat de klant een eigen GitHub-account maken. Deel nooit het account van de beheerder.
2. Nodig dat account uit als **outside collaborator**, alleen op deze repository, met de rol **Read**. Maak de klant geen lid van de organisatie.
3. Controleer het. Open de repository met het account van de klant. De knop om een bestand te bewerken mag niet direct opslaan in deze repository.
4. Haal op die computer een kopie op, **naast** de klantmap en niet erin.
5. Stopt de samenwerking, verwijder dan de toegang. Een eerder opgehaalde kopie blijft bij de klant. Spreek vooraf af wat daarmee mag.

Wie mag lezen, ziet de hele repository en haar geschiedenis. Zet er dus nooit klantgegevens, prijzen of geheimen in.

## Zonder GitHub bij de klant

Lever een uitgepakte versie als map. De klant heeft dan geen account nodig en kan niets terugschrijven. Een nieuwe versie lever je opnieuw aan. Dit is de eenvoudigste weg zolang er nog geen organisatie is.

Een [deploy key](https://docs.github.com/en/authentication/connecting-to-github-with-ssh/managing-deploy-keys) kan ook alleen lezen, maar verloopt niet vanzelf en hangt niet aan een persoon. Gebruik die alleen als IT haar beheert.

## De kopie op de computer

Een lokale kopie is altijd aan te passen, ook met leesrecht. Dat verandert niets bij ons. Klopt een kopie niet meer, haal haar dan opnieuw op. De agent krijgt daarom ook zelf de opdracht deze map alleen te lezen.
