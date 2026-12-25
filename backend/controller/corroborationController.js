import Corroboration from "../models/Corroboration.js";
import Issue from "../models/Issue.js";

export const CreateCorroboration = async (req, res) => {
  try {
    const { issue_id } = req.body;
    const user_id = req.user._id;

    const corroborate = await Corroboration.create({ issue_id, user_id });

    const issue = await Issue.findByIdAndUpdate(
      issue_id,
      { $inc: { corroboration_count: 1 } },
      { new: true },
    );

    return res.json({ corroborated: corroborate, issue: issue });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ msg: "you already corroburated" });
    }
    return res.status(500).json({ msg:`corrobation Failed ${error}`  });
  }
};

export const getYourCorroborations = async (req, res) => {
  try {
    const user_id = req.user._id;

    const allCorroboration = await Corroboration.find({ user_id });
    if (allCorroboration.length == 0) {
      return res.json({ msg: "Appears to have 0 corroborations" });
    }

    return res.json({ msg: "Success", list: allCorroboration });
  } catch (error) {
    return res.status(500).json({ error: error });
  }
};

export const deleteCorroboration = async (req, res) => {
  try {
    const { corro_id } = req.body;
    const user_id = req.user._id;

    const corroborate = await Corroboration.findOneAndDelete({
      _id: corro_id,
      user_id,
    });

    if (!corroborate) {
      return res.status(404).json({msg:"Can't find to delete"});
    }

    const issue = await Issue.findByIdAndUpdate(
      corroborate.issue_id,
      { $inc: { corroboration_count: -1 } },
      { new: true },
    );

    return res
      .status(200)
      .json({ msg: "Deleted successful", corroboation: corroborate ,"issue":issue});
  } catch (err) {
    return res.status(500).json({ msg: `error ${err}` });
  }
};


export const toggleCorroboration = async (req, res) => {
  try {
    const { issue_id } = req.body;
    const user_id = req.user._id;

    const existing = await Corroboration.findOneAndDelete({ issue_id, user_id });

    if (existing) {
      const issue = await Issue.findByIdAndUpdate(
        issue_id,
        { $inc: { corroboration_count: -1 } },
        { new: true }
      );
      return res.json({ corroborated: false, issue });
    }

    await Corroboration.create({ issue_id, user_id });
    const issue = await Issue.findByIdAndUpdate(
      issue_id,
      { $inc: { corroboration_count: 1 } },
      { new: true }
    );
    return res.json({ corroborated: true, issue });
  } catch (error) {
    return res.status(500).json({ msg: `Toggle failed: ${error.message}` });
  }
};



