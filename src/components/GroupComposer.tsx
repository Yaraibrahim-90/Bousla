"use client";

import { postToGroupAction } from "@/app/actions/community";

/* one composer: everyone writes, everyone replies. no pinned question. */
export function GroupComposer({ groupId, replyTo }: { groupId: string; replyTo?: string }) {
  return (
    <form action={postToGroupAction} className="gcomposer">
      <input type="hidden" name="group_id" value={groupId} />
      {replyTo ? <input type="hidden" name="reply_to" value={replyTo} /> : null}
      <textarea
        className="gcomposer__field"
        name="body"
        rows={replyTo ? 1 : 2}
        placeholder={replyTo ? "اكتب ردك" : "اكتب حاجة للمجموعة"}
        required
      />
      <div className="gcomposer__row">
        <button className="btn btn--primary gcomposer__send" type="submit">
          إرسال
        </button>
      </div>
    </form>
  );
}
