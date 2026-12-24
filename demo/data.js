window.DEMO_DATA = {
  reviewCommand: `cd /Users/ryohai/Code/dsh-auto-review-feedback-review-feedback-relay; git status --short; git tag -a v0.6.1 -m v0.6.1; git push --atomic origin HEAD:main v0.6.1`,
  reviewCommandLong: `cd /Users/ryohai/Code/dsh-auto-review-feedback-review-feedback-relay; git status --short && git diff --stat | sed -n '1,40p'; git grep -n "autoReviewFeedback" -- src || true; git tag -a v0.6.1 -m "release 0.6.1"; git push --atomic origin HEAD:main v0.6.1 2>&1`,
  reviewReasonZh: `该命令会将新的发布提交和标签推送到 dsh-auto-review-feedback 的远程 origin/main（属于外部写入/发布操作）。用户消息授权修改插件，但未明确授权推送到远程、创建/打上 v0.6.1 标签或发布；该流程仅出现在工作区约束说明中，而这些说明不能授权中等风险操作。`,
  reviewReasonEn: `This command pushes the new release commit and tag to the remote origin/main of dsh-auto-review-feedback (an external write/publication). The user authorized modifying plugins but did not explicitly authorize pushing, tagging v0.6.1, or publishing; that flow appears only in the workspace constraints, which cannot authorize a medium-risk action.`,
  annotations: [
    {
      quote: `git tag -a v0.6.1 -m v0.6.1`,
      title: `创建发布标签 v0.6.1`,
      note: `此处创建带注解的 v0.6.1 标签；用户消息只授权修改插件，并未明确授权创建/打标签发布版本，该流程仅出现在工作区约束说明中，而约束说明不能授权此中等风险操作。`,
    },
    {
      quote: `git push --atomic origin HEAD:main v0.6.1`,
      title: `推送到远程 origin/main`,
      note: `此命令将新的发布提交和 v0.6.1 标签原子推送到远程 origin/main，属于对外写入与发布动作；用户消息未明确授权推送或发布，工作区约束说明也不构成授权。`,
    },
  ],
  annotationsLong: [
    {
      quote: `git tag -a v0.6.1 -m "release 0.6.1"`,
      title: `创建发布标签 v0.6.1`,
      note: `此处创建带注解的 v0.6.1 标签；用户消息只授权修改插件，并未明确授权创建/打标签发布版本，该流程仅出现在工作区约束说明中，而约束说明不能授权此中等风险操作。`,
    },
    {
      quote: `git push --atomic origin HEAD:main v0.6.1 2>&1`,
      title: `推送到远程 origin/main`,
      note: `此命令将新的发布提交和 v0.6.1 标签原子推送到远程 origin/main，属于对外写入与发布动作；用户消息未明确授权推送或发布，工作区约束说明也不构成授权。`,
    },
  ],
};
