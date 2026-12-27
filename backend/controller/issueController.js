import Issue from "../models/Issue.js";
import Issuemedia from "../models/Issuemedia.js";
import Issueupdate from "../models/Issueupdate.js";
import Corroboration from "../models/Corroboration.js";
import Notification from "../models/Notification.js";
import { v2 as cloudinary } from "cloudinary";

export const createIss = async (req, res) => {
  try {
    let {
      title,
      description,
      type,
      location,
      address_text,
      severity_reported,
    } = req.body;
    let issMedia = null;
    const submitter_id = req.user._id;

    if (typeof location == "string") {
      location = JSON.parse(location);
    }

    const nearIss = await getNearBy(location);
    if (nearIss.length > 0) {
      return res.status(409).json({
        msg: "Other issue is near, try collaburating",
        iss: nearIss[0],
      });
    }

    let imageUrl = null;
    if (req.file) {
      cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET,
      });
      const result = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: "civil-issues" },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          },
        );
        stream.end(req.file.buffer);
      });

      imageUrl = result.secure_url;
    }
    const newIssue = await Issue.create({
      submitter_id,
      title,
      description,
      type,
      location,
      address_text,
      severity_reported,
    });

    if (imageUrl) {
      issMedia = await Issuemedia.create({
        issue_id: newIssue._id,
        url: imageUrl,
      });
    }

    await Issueupdate.create({
      issue_id: newIssue._id,
      actor_id: submitter_id,
      to_status: newIssue.status,
    });

    return res.json({
      msg: issMedia ? "Issue created with image" : "Issue created",
      submitter_id: submitter_id,
      title: title,
      description: description,
      type: type,
      location: location,
      address_text: address_text,
      severity_reported: severity_reported,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ msg: "Error creating issue" });
  }
};

export const deleteIss = async (req, res) => {
  try {
    const { id } = req.params;
    const iss = await Issue.findById(id);

    const isAdmin = req.user.role === "admin";
    const isOwner =
      iss.submitter_id.toString() === req.user.id && iss.status === "submitted";

    if (!isAdmin && !isOwner) {
      return res.status(403).json({ msg: "Not allowed to delete this issue" });
    }
    const mediaList = await Issuemedia.find({ issue_id: id });
    if (mediaList.length > 0) {
      cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET,
      });
      for (const m of mediaList) {
        if (m.url.includes("cloudinary.com")) {
          const parts = m.url.split("/");
          const filename = parts.pop().split(".")[0]; // e.g. "abc123"
          const folder = parts.pop(); // "civil-issues"
          await cloudinary.uploader.destroy(`${folder}/${filename}`);
        }
      }
    }
    await Issue.findByIdAndDelete(id);
    await Promise.all([
      Issuemedia.deleteMany({ issue_id: id }),
      Issueupdate.deleteMany({ issue_id: id }),
      Corroboration.deleteMany({ issue_id: id }),
      Notification.deleteMany({ issue_id: id }),
    ]);
    return res.send("deleted sucessfully");
  } catch (error) {
    return res.send(`Error ${error}`);
  }
};

export const listIss = async (req, res) => {
  try {
    const Alliss = await Issue.find().lean();
    const Allmedia = await Issuemedia.find().lean();

    const issuesWithImages = Alliss.map((iss) => {
      const media = Allmedia.find(
        (m) => m.issue_id.toString() == iss._id.toString(),
      );

      return { ...iss, image_url: media ? media.url : null };
    });

    return res.send(issuesWithImages);
  } catch (error) {
    return res.send("Error occured at ListallIss", error);
  }
};

export const GetIss = async (req, res) => {
  try {
    const { id } = req.params;
    const Issget = await Issue.findById(id).populate("submitter_id", "name");
    if (!Issget) {
      return res.status(404).json({ msg: "Issue not Found" });
    }

    const updates = await Issueupdate.find({ issue_id: id })
      .populate("actor_id", "name")
      .sort({ createdAt: -1 });

    const media = await Issuemedia.findOne({ issue_id: id });

    return res.json({
      issue: Issget,
      updates,
      image_url: media ? media.url : null,
    });
  } catch (error) {
    return res.status(400).send(`Error occured at getIss ${error}`);
  }
};

export const updateIss = async (req, res) => {
  try {
    const { id } = req.params;
    const updater_id = req.user.id;
    const { note } = req.body;
    const oldIss = await Issue.findById(id);
    if (!oldIss) {
      return res.status(404).json({ msg: "Issue not Found" });
    }

    const Iss = await Issue.findByIdAndUpdate(
      id,
      { $set: req.body },
      { returnDocument: "after", runValidators: true },
    );

    if (!Iss) {
      return res.status(404).json({ msg: "Issue not Found" });
    }

    if (oldIss.status != Iss.status) {
      await Issueupdate.create({
        issue_id: id,
        actor_id: updater_id,
        from_status: oldIss.status,
        to_status: Iss.status,
        note: note,
      });

      await Notification.create({
        user_id: Iss.submitter_id,
        issue_id: Iss._id,
        channel: "in_app",
        payload: `Your issue "${Iss.title}" status changed from ${oldIss.status} to ${Iss.status}`,
      });
    }

    return res.json({ msg: "Updated sucessfully", Issue: Iss });
  } catch (error) {
    return res
      .status(500)
      .json({ msg: "error at Update Issue", error: error.message });
  }
};

const getNearBy = async (location) => {
  const lng = location.coordinates[0];
  const lat = location.coordinates[1];

  const nearbyIssue = await Issue.find({
    status: { $nin: ["resolved", "closed", "rejected"] },
    location: {
      $nearSphere: {
        $geometry: {
          type: "Point",
          coordinates: [Number(lng), Number(lat)],
        },
        $maxDistance: 50,
      },
    },
  });
  return nearbyIssue;
};

export const getNearbyIssues = async (req, res) => {
  try {
    const { lng, lat } = req.query;
    if (
      !lat ||
      !lng ||
      Number.isNaN(Number(lat)) ||
      Number.isNaN(Number(lng))
    ) {
      return res.status(400).json({ msg: "Valid lat and lng are required" });
    }

    const issues = await getNearBy({ coordinates: [lng, lat] });

    return res.json({ status: "success", Iss: issues });
  } catch (error) {
    return res
      .status(500)
      .json({ msg: "Error finding nearby issues", error: error.message });
  }
};

export const editMyIss = async (req, res) => {
  const user_id = req.user.id;
  const issue_id = req.params.id;
  const { title, description, type } = req.body;
  const iss = await Issue.findById(issue_id);
  if (!iss) {
    return res.status(404).json({ msg: "Issue not Found" });
  }
  if (
    !(iss.submitter_id.toString() == user_id) ||
    !(iss.status === "submitted")
  ) {
    return res.status(403).json({ msg: "not allowed to update" });
  }

  const Iss = await Issue.findByIdAndUpdate(
    issue_id,
    { title: title, description: description, type: type },
    { returnDocument: "after", runValidators: true },
  );

  return res.json({ msg: "Issue updated" });
};
