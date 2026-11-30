USE taskflow;

-- ============================================================
-- PARTIE 3 : REQUÊTES DE LECTURE
-- ============================================================

-- 1. Tâches non terminées, de la plus récente à la plus ancienne
SELECT id, title, created_at
FROM tasks
WHERE finished = FALSE
ORDER BY created_at DESC;

-- 2. Titre de chaque tâche avec le nom de sa catégorie (JOIN)
SELECT t.title, c.name AS category
FROM tasks t
JOIN categories c ON c.id = t.category_id;

-- 3. Titre, catégorie et utilisateur propriétaire (double JOIN)
SELECT t.title, c.name AS category, u.name AS user
FROM tasks t
JOIN categories c ON c.id = t.category_id
JOIN users u      ON u.id = t.user_id;

-- 4. Tâches dont le titre contient le mot "maquette" (LIKE)
SELECT id, title
FROM tasks
WHERE title LIKE '%maquette%';

-- ============================================================
-- PARTIE 4 : REQUÊTES D'AGRÉGATION
-- ============================================================

-- 5. Nombre total de tâches par catégorie (GROUP BY + COUNT)
SELECT c.name AS category, COUNT(*) AS task_count
FROM tasks t
JOIN categories c ON c.id = t.category_id
GROUP BY c.name;

-- 6. Nombre de tâches par utilisateur
SELECT u.name AS user, COUNT(*) AS task_count
FROM tasks t
JOIN users u ON u.id = t.user_id
GROUP BY u.name;

-- 7. Catégories ayant strictement plus de 2 tâches (HAVING)
SELECT c.name AS category, COUNT(*) AS task_count
FROM tasks t
JOIN categories c ON c.id = t.category_id
GROUP BY c.name
HAVING COUNT(*) > 2;

-- ============================================================
-- PARTIE 5 : MISES À JOUR ET SUPPRESSIONS
-- ============================================================

-- 8. Marquer la tâche 3 ("Valider la maquette avec le client") comme terminée
UPDATE tasks
SET finished = TRUE
WHERE id = 3;

-- Vérification
SELECT id, title, finished FROM tasks WHERE id = 3;

-- 9. Supprimer la tâche 11 ("Configurer le dépôt GitHub")
--    D'abord, vérifier la condition avec un SELECT
SELECT id, title FROM tasks WHERE id = 11;

--    Puis supprimer
DELETE FROM tasks
WHERE id = 11;

-- 10. Ajouter la colonne priority (valeur par défaut 'normale')
ALTER TABLE tasks
ADD COLUMN priority VARCHAR(20) NOT NULL DEFAULT 'normale';

-- Vérification de la structure finale
DESCRIBE tasks;