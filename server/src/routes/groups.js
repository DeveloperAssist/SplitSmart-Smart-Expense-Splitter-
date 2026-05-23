import { Router } from 'express';
import { sqlite } from '../db/index.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

/**
 * GET /api/groups
 */
router.get('/', (req, res) => {
  try {
    const userGroups = sqlite
      .prepare(
        `SELECT
          g.id,
          g.name,
          g.description,
          g.created_by as createdBy,
          g.created_at as createdAt,
          (SELECT COUNT(*) FROM group_members WHERE group_id = g.id) as memberCount,
          (SELECT COALESCE(SUM(amount), 0) FROM expenses WHERE group_id = g.id) as totalExpenses
        FROM groups g
        INNER JOIN group_members gm ON g.id = gm.group_id
        WHERE gm.user_id = ?
        ORDER BY g.created_at DESC`
      )
      .all(req.user.id);

    res.json(userGroups);
  } catch (err) {
    console.error('Get groups error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * GET /api/groups/:id
 */
router.get('/:id', (req, res) => {
  try {
    const groupId = parseInt(req.params.id);

    const membership = sqlite
      .prepare('SELECT id FROM group_members WHERE group_id = ? AND user_id = ?')
      .get(groupId, req.user.id);

    if (!membership) {
      return res.status(403).json({ error: 'You are not a member of this group' });
    }

    const group = sqlite
      .prepare('SELECT id, name, description, created_by as createdBy, created_at as createdAt FROM groups WHERE id = ?')
      .get(groupId);

    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }

    const members = sqlite
      .prepare(
        `SELECT
          gm.id as membershipId,
          gm.user_id as userId,
          u.name,
          u.email,
          u.upi_id as upiId,
          gm.joined_at as joinedAt
        FROM group_members gm
        INNER JOIN users u ON gm.user_id = u.id
        WHERE gm.group_id = ?
        ORDER BY gm.joined_at ASC`
      )
      .all(groupId);

    res.json({ ...group, members });
  } catch (err) {
    console.error('Get group error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * POST /api/groups
 */
router.post('/', (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Group name is required' });
    }

    const result = sqlite
      .prepare('INSERT INTO groups (name, description, created_by) VALUES (?, ?, ?)')
      .run(name.trim(), description?.trim() || null, req.user.id);

    const groupId = result.lastInsertRowid;

    sqlite
      .prepare('INSERT INTO group_members (group_id, user_id) VALUES (?, ?)')
      .run(groupId, req.user.id);

    const newGroup = sqlite
      .prepare(
        `SELECT
          g.id, g.name, g.description,
          g.created_by as createdBy,
          g.created_at as createdAt,
          1 as memberCount,
          0 as totalExpenses
        FROM groups g WHERE g.id = ?`
      )
      .get(groupId);

    res.status(201).json(newGroup);
  } catch (err) {
    console.error('Create group error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * DELETE /api/groups/:id
 */
router.delete('/:id', (req, res) => {
  try {
    const groupId = parseInt(req.params.id);

    const group = sqlite
      .prepare('SELECT created_by FROM groups WHERE id = ?')
      .get(groupId);

    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }

    if (group.created_by !== req.user.id) {
      return res.status(403).json({ error: 'Only the group creator can delete it' });
    }

    sqlite.prepare('DELETE FROM expense_splits WHERE expense_id IN (SELECT id FROM expenses WHERE group_id = ?)').run(groupId);
    sqlite.prepare('DELETE FROM expenses WHERE group_id = ?').run(groupId);
    sqlite.prepare('DELETE FROM settlements WHERE group_id = ?').run(groupId);
    sqlite.prepare('DELETE FROM group_members WHERE group_id = ?').run(groupId);
    sqlite.prepare('DELETE FROM groups WHERE id = ?').run(groupId);

    res.json({ message: 'Group deleted successfully' });
  } catch (err) {
    console.error('Delete group error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * POST /api/groups/:id/members
 */
router.post('/:id/members', (req, res) => {
  try {
    const groupId = parseInt(req.params.id);
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const membership = sqlite
      .prepare('SELECT id FROM group_members WHERE group_id = ? AND user_id = ?')
      .get(groupId, req.user.id);

    if (!membership) {
      return res.status(403).json({ error: 'You are not a member of this group' });
    }

    const userToAdd = sqlite
      .prepare('SELECT id, name, email, upi_id as upiId FROM users WHERE email = ?')
      .get(email.toLowerCase().trim());

    if (!userToAdd) {
      return res.status(404).json({ error: 'No user found with that email. They need to register first.' });
    }

    const alreadyMember = sqlite
      .prepare('SELECT id FROM group_members WHERE group_id = ? AND user_id = ?')
      .get(groupId, userToAdd.id);

    if (alreadyMember) {
      return res.status(409).json({ error: 'User is already a member of this group' });
    }

    sqlite
      .prepare('INSERT INTO group_members (group_id, user_id) VALUES (?, ?)')
      .run(groupId, userToAdd.id);

    res.status(201).json({
      userId: userToAdd.id,
      name: userToAdd.name,
      email: userToAdd.email,
      upiId: userToAdd.upiId,
    });
  } catch (err) {
    console.error('Add member error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * DELETE /api/groups/:id/members/:userId
 */
router.delete('/:id/members/:userId', (req, res) => {
  try {
    const groupId = parseInt(req.params.id);
    const userId = parseInt(req.params.userId);

    const group = sqlite
      .prepare('SELECT created_by FROM groups WHERE id = ?')
      .get(groupId);

    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }

    if (group.created_by !== req.user.id && req.user.id !== userId) {
      return res.status(403).json({ error: 'Only the group creator can remove members' });
    }

    sqlite
      .prepare('DELETE FROM group_members WHERE group_id = ? AND user_id = ?')
      .run(groupId, userId);

    res.json({ message: 'Member removed' });
  } catch (err) {
    console.error('Remove member error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
