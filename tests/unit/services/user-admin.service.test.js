const { Types } = require("mongoose");
const User = require("../../../src/models/users.model");
const {
  updateUserRoleService,
  updateUserService,
} = require("../../../src/services/user-admin.service");
const { createMockReq } = require("../../helpers/mock.req.helper");

jest.mock("../../../src/models/users.model");

describe("user-admin.service", () => {
  const adminId = new Types.ObjectId();
  const targetUserId = new Types.ObjectId();

  describe("updateUserRoleService", () => {
    it("throws 403 when admin attempts to change their own role", async () => {
      const req = createMockReq({
        params: { user_id: adminId.toString() },
        user: { _id: adminId },
        body: { role: "user" },
      });

      await expect(updateUserRoleService(req)).rejects.toMatchObject({
        statusCode: 403,
        message: "You Cannot Change Your Own Role",
      });
    });

    it("updates another user's role and strips password/__v from response", async () => {
      const targetDoc = {
        _id: targetUserId,
        role: "user",
        save: jest.fn().mockResolvedValue(undefined),
        toObject: () => ({
          _id: targetUserId,
          role: "manager",
          password: "secret",
          __v: 0,
        }),
      };
      User.findById.mockResolvedValue(targetDoc);

      const req = createMockReq({
        params: { user_id: targetUserId.toString() },
        user: { _id: adminId },
        body: { role: "manager" },
      });

      const result = await updateUserRoleService(req);

      expect(targetDoc.role).toBe("manager");
      expect(targetDoc.save).toHaveBeenCalledTimes(1);
      expect(result.password).toBeUndefined();
      expect(result.__v).toBeUndefined();
    });
  });

  describe("updateUserService", () => {
    it("updates user name and generates slugified slug cleanly", async () => {
      const targetDoc = {
        _id: targetUserId,
        name: "Old Name",
        slug: "old-name",
        email: "old@example.com",
        phone: "01012345678",
        save: jest.fn().mockResolvedValue(undefined),
        toObject() {
          return {
            _id: this._id,
            name: this.name,
            slug: this.slug,
            email: this.email,
            phone: this.phone,
            password: "secret",
            __v: 0,
          };
        },
      };
      User.findById.mockResolvedValue(targetDoc);

      const req = createMockReq({
        params: { user_id: targetUserId.toString() },
        body: { name: "New Admin Name" },
      });

      const result = await updateUserService(req);

      expect(result.name).toBe("New Admin Name");
      expect(result.slug).toBe("new-admin-name");
      expect(result.password).toBeUndefined();
    });

    it("throws 409 when new email is already in use", async () => {
      User.findById.mockResolvedValue({
        _id: targetUserId,
        email: "old@example.com",
        phone: "01012345678",
      });
      User.findOne.mockResolvedValue({ _id: "another-user" });

      const req = createMockReq({
        params: { user_id: targetUserId.toString() },
        body: { email: "taken@example.com" },
      });

      await expect(updateUserService(req)).rejects.toMatchObject({
        statusCode: 409,
        message: "Email Already In Use",
      });
    });
  });
});
