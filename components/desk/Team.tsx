"use client";

import Image from "next/image";
import { Check, Clock3, Lock, Mail, ShieldCheck, UserPlus, UsersRound, X } from "lucide-react";
import { useState } from "react";
import { TEAM, type Member } from "@/lib/desk";
import { useDesk } from "./store";

type Role = Member["role"];
const ROLES: Role[] = ["Owner", "Manager", "Agent"];
const PERMS = [
  { id: "phones", label: "See owner phone numbers", hint: "Hidden numbers stop agents walking off with your stock" },
  { id: "edit", label: "Edit the property register" },
  { id: "publish", label: "Publish listings to Zamulk" },
  { id: "leads", label: "See every agent’s leads", hint: "Off: agents only see leads assigned to them" },
  { id: "money", label: "See commissions and payouts" },
  { id: "export", label: "Export data to Excel" },
  { id: "team", label: "Invite and remove team members" },
] as const;
type Perm = (typeof PERMS)[number]["id"];
const START: Record<Exclude<Role, "Owner">, Perm[]> = { Manager: ["phones", "edit", "publish", "leads", "money", "export"], Agent: ["edit"] };
const SEATS = 4;
const LAST = ["Online now", "12 min ago", "Online now", "2 h ago"];

export function Team() {
  const { toast } = useDesk();
  const [members, setMembers] = useState(TEAM.map((m, i) => ({ ...m, last: LAST[i], pending: false, email: "" })));
  const [perms, setPerms] = useState(START);
  const [inviting, setInviting] = useState(false);
  const used = members.length;

  const toggle = (role: "Manager" | "Agent", p: Perm) => {
    const on = perms[role].includes(p);
    setPerms({ ...perms, [role]: on ? perms[role].filter((x) => x !== p) : [...perms[role], p] });
    toast(`${role}s ${on ? "can no longer" : "can now"} ${PERMS.find((x) => x.id === p)!.label.toLowerCase()}`);
  };

  return (
    <div className="desk-page">
      <div className="flex items-center gap-[14px]">
        <UsersRound className="size-[34px] text-brand-600" strokeWidth={1.6} />
        <div>
          <h1 className="text-[26px] font-bold text-ink">Team &amp; roles</h1>
          <p className="text-[14px] text-muted">Decide exactly what each person can see. Owner phone numbers stay yours.</p>
        </div>
        <div className="ml-auto flex items-center gap-[10px] rounded-[12px] border border-line bg-white px-[14px] py-[8px] text-[13px]">
          <span className="font-semibold text-ink">Logins</span>
          <span className="flex gap-[4px]">
            {Array.from({ length: Math.max(SEATS, used) }, (_, i) => (
              <span key={i} className={`h-[8px] w-[20px] rounded-full transition-colors ${i < used ? (i >= SEATS ? "bg-[#f59e0b]" : "bg-brand-600") : "bg-[#e7edf5]"}`} />
            ))}
          </span>
          <span className="text-muted tabular-nums">
            {used}/{SEATS} on Agency plan
          </span>
        </div>
        <button onClick={() => setInviting(true)} className="btn-primary flex h-[42px] items-center gap-[8px] rounded-[11px] px-[18px] text-[14px] font-semibold">
          <UserPlus className="size-[17px]" /> Invite member
        </button>
      </div>

      <section className="desk-card mt-[16px] overflow-hidden">
        <table className="desk-table w-full border-collapse">
          <thead>
            <tr>
              <th>Member</th>
              <th>Role</th>
              <th>Open leads</th>
              <th>Deals this month</th>
              <th>Avg. first reply</th>
              <th>Last active</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {members.map((m, i) => (
              <tr key={m.id} className="tour-row cursor-default" style={{ animationDelay: `${i * 40}ms` }}>
                <td>
                  <span className="flex items-center gap-[10px]">
                    {m.pending ? (
                      <span className="grid size-[36px] place-items-center rounded-full bg-page text-muted">
                        <Mail className="size-[16px]" />
                      </span>
                    ) : (
                      <span className="relative size-[36px] overflow-hidden rounded-full">
                        <Image src={m.photo} alt="" fill sizes="36px" className="object-cover" />
                      </span>
                    )}
                    <span>
                      <span className="block font-semibold">{m.name}</span>
                      <span className="block text-[11.5px] text-muted">{m.pending ? m.email : `${m.name.split(" ")[0].toLowerCase()}@enclave.pk`}</span>
                    </span>
                  </span>
                </td>
                <td>
                  {m.role === "Owner" ? (
                    <span className="flex items-center gap-[5px] font-semibold text-ink">
                      <ShieldCheck className="size-[15px] text-brand-600" /> Owner
                    </span>
                  ) : (
                    <span className="inline-flex rounded-[9px] border border-line p-[2px] text-[12px] font-semibold">
                      {(["Manager", "Agent"] as const).map((r) => (
                        <button
                          key={r}
                          onClick={() => {
                            if (m.role === r) return;
                            setMembers((ms) => ms.map((x) => (x.id === m.id ? { ...x, role: r } : x)));
                            toast(`${m.name.split(" ")[0]} is now ${r === "Agent" ? "an" : "a"} ${r}`);
                          }}
                          className={`rounded-[7px] px-[9px] py-[3px] transition ${m.role === r ? "bg-ink text-white" : "text-ink/70 hover:bg-page"}`}
                        >
                          {r}
                        </button>
                      ))}
                    </span>
                  )}
                </td>
                <td className="tabular-nums">{m.pending ? "—" : m.leads}</td>
                <td className="tabular-nums">{m.pending ? "—" : m.deals}</td>
                <td>
                  {m.pending ? (
                    "—"
                  ) : (
                    <span className={`flex items-center gap-[4px] font-semibold ${m.replyMins <= 10 ? "text-verified-dark" : "text-[#b45309]"}`}>
                      <Clock3 className="size-[13px]" /> {m.replyMins} min
                    </span>
                  )}
                </td>
                <td>{m.pending ? <span className="rounded-[7px] bg-[#fff4d6] px-[8px] py-[2px] text-[11.5px] font-semibold text-[#8a5a00]">Invite sent</span> : <span className={m.last === "Online now" ? "flex items-center gap-[5px] font-semibold text-verified-dark" : "text-muted"}>{m.last === "Online now" && <span className="size-[7px] rounded-full bg-verified" />} {m.last}</span>}</td>
                <td className="text-right">
                  {m.role !== "Owner" && (
                    <button
                      onClick={() => {
                        setMembers((ms) => ms.filter((x) => x.id !== m.id));
                        toast(m.pending ? "Invite cancelled" : `${m.name} removed · their leads move to you`);
                      }}
                      className="rounded-[8px] px-[8px] py-[4px] text-[12px] font-semibold text-muted hover:bg-[#fdecec] hover:text-[#dc2626]"
                    >
                      {m.pending ? "Cancel" : "Remove"}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="desk-card mt-[14px] p-[18px]">
        <h2 className="text-[17px] font-bold text-ink">Permissions</h2>
        <p className="text-[13px] text-muted">Changes apply instantly to everyone with that role.</p>
        <div className="mt-[12px] grid grid-cols-[minmax(0,1fr)_64px_64px_64px] text-[12.5px] sm:grid-cols-[1fr_120px_120px_120px] sm:text-[13.5px]">
          <span />
          {ROLES.map((r) => (
            <span key={r} className="pb-[8px] text-center text-[12.5px] font-bold text-muted">
              {r}
            </span>
          ))}
          {PERMS.map((p) => (
            <div key={p.id} className="contents">
              <span className="border-t border-line py-[10px]">
                <span className="block font-semibold text-ink">{p.label}</span>
                {"hint" in p && <span className="block text-[12px] text-muted">{p.hint}</span>}
              </span>
              <span className="grid place-items-center border-t border-line" title="Owners can do everything">
                <Lock className="size-[14px] text-[#9aa9bd]" />
              </span>
              {(["Manager", "Agent"] as const).map((r) => {
                const on = perms[r].includes(p.id);
                return (
                  <span key={r} className="grid place-items-center border-t border-line">
                    <button role="switch" aria-checked={on} aria-label={`${r}: ${p.label}`} onClick={() => toggle(r, p.id)} className="mini-switch" />
                  </span>
                );
              })}
            </div>
          ))}
        </div>
      </section>

      {inviting && (
        <InviteModal
          full={used >= SEATS}
          onClose={() => setInviting(false)}
          onInvite={(email, role, extra) => {
            setMembers((ms) => [...ms, { id: `inv-${Date.now()}`, name: email.split("@")[0].replace(/[._]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()), role, photo: "", deals: 0, replyMins: 0, leads: 0, last: "", pending: true, email }]);
            toast(extra ? `Invite sent · extra login added at PKR 1,000/month` : `Invite sent to ${email}`);
            setInviting(false);
          }}
        />
      )}
    </div>
  );
}

function InviteModal({ full, onClose, onInvite }: { full: boolean; onClose: () => void; onInvite: (email: string, role: Role, extra: boolean) => void }) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("Agent");
  const [extra, setExtra] = useState(false);
  const valid = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email) && (!full || extra);
  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-[#0b1f3a]/35 px-[10px] py-[20px] backdrop-blur-[2px]" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (valid) onInvite(email.trim(), role, extra);
        }}
        className="palette w-full max-w-[460px] rounded-[18px] bg-white p-[22px] shadow-[0_40px_80px_-30px_rgb(4_18_40/0.6)]"
        role="dialog"
        aria-label="Invite member"
      >
        <div className="flex items-center">
          <h2 className="text-[19px] font-bold text-ink">Invite a team member</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="ml-auto grid size-[32px] place-items-center rounded-[8px] text-muted hover:bg-page">
            <X className="size-[17px]" />
          </button>
        </div>
        <label className="mt-[14px] block text-[12.5px] font-semibold text-ink">
          Email
          <input autoFocus type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@agency.pk" className="mt-[4px] h-[42px] w-full rounded-[10px] border border-[#d5deea] px-[12px] text-[14px] font-normal outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10" />
        </label>
        <div className="mt-[12px] text-[12.5px] font-semibold text-ink">Role</div>
        <div className="mt-[4px] grid grid-cols-2 gap-[8px]">
          {(["Agent", "Manager"] as const).map((r) => (
            <button key={r} type="button" onClick={() => setRole(r)} aria-pressed={role === r} className={`rounded-[11px] border p-[10px] text-left transition ${role === r ? "border-brand-500 bg-brand-50" : "border-line hover:border-brand-200"}`}>
              <span className="flex items-center gap-[6px] text-[14px] font-semibold text-ink">
                {r} {role === r && <Check className="pop-in size-[14px] text-brand-600" strokeWidth={3} />}
              </span>
              <span className="text-[12px] text-muted">{r === "Agent" ? "Own leads and listings only" : "Everything except billing"}</span>
            </button>
          ))}
        </div>
        {full && (
          <button type="button" onClick={() => setExtra(!extra)} className={`pop-in mt-[12px] flex w-full items-center gap-[10px] rounded-[12px] border p-[12px] text-left transition ${extra ? "border-[#f59e0b] bg-[#fff7e6]" : "border-[#fcd9a8] bg-[#fffbf3]"}`}>
            <span className={`grid size-[20px] shrink-0 place-items-center rounded-[6px] border-2 ${extra ? "border-[#f59e0b] bg-[#f59e0b] text-white" : "border-[#f2c27a]"}`}>{extra && <Check className="size-[12px]" strokeWidth={3.5} />}</span>
            <span className="text-[13px]">
              <b className="block text-ink">All 4 logins are in use</b>
              <span className="text-ink/70">Add an extra login for PKR 1,000/month, billed with your plan.</span>
            </span>
          </button>
        )}
        <button disabled={!valid} className="btn-primary mt-[16px] flex h-[42px] w-full items-center justify-center gap-[8px] rounded-[11px] text-[14px] font-semibold disabled:opacity-50">
          <Mail className="size-[16px]" /> Send invite
        </button>
      </form>
    </div>
  );
}
