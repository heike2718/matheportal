use minikaenguru;

alter table kinder drop column klassenstufe_pruefen;
alter table kinder drop column dublette_pruefen;

alter table kinder drop foreign key fk_kinder_laender;

alter table kinder drop column kuerzel_land;

alter table teilnahmen add kuerzel_land varchar(10) comment 'Kürzel des Landes oder Bundeslandes' after auswertungsart;

alter table teilnahmen add constraint fk_teilnahmen_laender FOREIGN KEY (kuerzel_land) REFERENCES laender(kuerzel); 
