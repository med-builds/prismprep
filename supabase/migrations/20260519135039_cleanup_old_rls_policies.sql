-- Drop old duplicate policies that still use auth.uid() = user_id
DROP POLICY IF EXISTS "Users manage own bookmarks" ON user_bookmarks;
DROP POLICY IF EXISTS "Users manage own notes" ON user_notes;
DROP POLICY IF EXISTS "Users manage own revealed" ON user_revealed;
DROP POLICY IF EXISTS "Users manage own viewed" ON user_viewed;
