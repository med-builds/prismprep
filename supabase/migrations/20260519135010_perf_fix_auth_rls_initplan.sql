-- Fix auth RLS initplan: use (select auth.uid()) instead of auth.uid()
DROP POLICY IF EXISTS user_bookmarks_all ON user_bookmarks;
DROP POLICY IF EXISTS user_bookmarks_select ON user_bookmarks;
CREATE POLICY user_bookmarks_all ON user_bookmarks FOR ALL USING ((auth.uid()) = (select auth.uid())) WITH CHECK ((auth.uid()) = (select auth.uid()));

DROP POLICY IF EXISTS user_notes_all ON user_notes;
DROP POLICY IF EXISTS user_notes_select ON user_notes;
CREATE POLICY user_notes_all ON user_notes FOR ALL USING ((auth.uid()) = (select auth.uid())) WITH CHECK ((auth.uid()) = (select auth.uid()));

DROP POLICY IF EXISTS user_revealed_all ON user_revealed;
DROP POLICY IF EXISTS user_revealed_select ON user_revealed;
CREATE POLICY user_revealed_all ON user_revealed FOR ALL USING ((auth.uid()) = (select auth.uid())) WITH CHECK ((auth.uid()) = (select auth.uid()));

DROP POLICY IF EXISTS user_viewed_all ON user_viewed;
DROP POLICY IF EXISTS user_viewed_select ON user_viewed;
CREATE POLICY user_viewed_all ON user_viewed FOR ALL USING ((auth.uid()) = (select auth.uid())) WITH CHECK ((auth.uid()) = (select auth.uid()));
