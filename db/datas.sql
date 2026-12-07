USE taskflow;

-- Demo1234!
INSERT INTO users (name, email, password) VALUES
  ('Bastien RECORD', 'bastien@gmail.com', '$2b$10$TxKxe2CE659XDJmHKRFS3OByBqK8yNy1SbXBlKYUh28YmGUXd4lOK'),
  ('Elora THIEBLIN', 'elora@gmail.com',   '$2b$10$jtmbymcYBPqq070i0bVET.dFzgfe3T/Q0LJA2FcfEtbcbEy7vkRvm');

INSERT INTO categories (name, color) VALUES
  ('Design', '#71D2E3'),
  ('Dev',    '#44445A'),
  ('DevOps',     '#E3A871'),
  ('Setup',  '#8B8BA3');

INSERT INTO tasks (title, description, finished, due_date, latitude, longitude, address, created_at, user_id, category_id) VALUES
  ('Créer la maquette de l écran d accueil', 'Version haute fidélité', TRUE,  NULL, NULL, NULL, NULL, '2026-11-02 09:00:00', 1, 1),
  ('Choisir la palette de couleurs',         NULL,                      TRUE,  NULL, NULL, NULL, NULL, '2026-11-03 10:30:00', 1, 1),
  ('Valider la maquette avec le client',     NULL,                      FALSE, '2026-12-15 14:00:00', 48.8687, 2.3317, '12 rue de la Paix 75002 Paris', '2026-11-10 14:00:00', 2, 1),
  ('Installer Node.js et VS Code',           NULL,                      TRUE,  NULL, NULL, NULL, NULL, '2026-11-01 08:00:00', 1, 4),
  ('Configurer Expo Go',                     'Sur le téléphone',        TRUE,  NULL, NULL, NULL, NULL, '2026-11-01 08:30:00', 2, 4),
  ('Créer le composant TaskCard',            NULL,                      TRUE,  NULL, NULL, NULL, NULL, '2026-11-05 11:00:00', 1, 2),
  ('Mettre en place la navigation',          'Stack et Tab',            TRUE,  NULL, NULL, NULL, NULL, '2026-11-12 15:00:00', 2, 2),
  ('Gérer l état des tâches',                NULL,                      FALSE, '2026-12-18 17:00:00', NULL, NULL, NULL, '2026-11-14 09:45:00', 1, 2),
  ('Écrire l API Express',                   'Pour le TP4',             FALSE, '2026-12-12 10:00:00', NULL, NULL, NULL, '2026-11-20 10:00:00', 2, 2),
  ('Écrire le docker-compose de la base',    NULL,                      FALSE, NULL, NULL, NULL, NULL, '2026-11-18 16:00:00', 1, 3),
  ('Configurer le dépôt GitHub',             NULL,                      FALSE, NULL, NULL, NULL, NULL, '2026-11-19 16:30:00', 2, 3),
  ('Préparer le déploiement',                NULL,                      FALSE, '2026-12-20 09:00:00', NULL, NULL, NULL, '2026-11-21 13:00:00', 1, 3);