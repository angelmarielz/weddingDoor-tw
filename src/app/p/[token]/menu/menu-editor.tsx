"use client";

import { useState, useTransition } from "react";
import type { MenuCourse } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  addMenuCourseAction,
  deleteMenuCourseAction,
  moveMenuCourseAction,
  updateMenuCourseAction,
} from "./actions";

const EVENT_LABEL = {
  WEDDING: "結婚 / 喜宴",
  ENGAGEMENT: "訂婚",
  TEA: "茶會",
  RETURN: "歸寧",
  OTHER: "其他",
} as const;

type EventKey = keyof typeof EVENT_LABEL;

export function MenuEditor({
  token,
  coupleLabel,
  byEvent,
}: {
  token: string;
  coupleLabel: string;
  byEvent: Record<EventKey, MenuCourse[]>;
}) {
  const [activeEvent, setActiveEvent] = useState<EventKey>("WEDDING");
  const courses = byEvent[activeEvent] ?? [];

  return (
    <div className="space-y-5">
      {/* Event tabs */}
      <div className="card-flat p-1.5 inline-flex gap-1 overflow-x-auto">
        {(Object.keys(EVENT_LABEL) as EventKey[]).map((k) => {
          const count = byEvent[k]?.length ?? 0;
          return (
            <button
              key={k}
              type="button"
              onClick={() => setActiveEvent(k)}
              className={cn(
                "px-4 py-2 rounded-md text-sm font-medium whitespace-nowrap transition-colors",
                activeEvent === k
                  ? "bg-rouge text-white"
                  : "text-ink-soft hover:text-ink hover:bg-paper-deep",
              )}
            >
              {EVENT_LABEL[k]}
              {count > 0 && (
                <span className="ml-1.5 opacity-60">({count})</span>
              )}
            </button>
          );
        })}
      </div>

      <div className="flex justify-between items-center">
        <h2 className="font-serif text-xl">
          {EVENT_LABEL[activeEvent]}菜單
        </h2>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => window.print()}
            disabled={courses.length === 0}
          >
            列印菜單
          </Button>
        </div>
      </div>

      <AddCourseForm token={token} eventType={activeEvent} />

      {courses.length === 0 ? (
        <div className="card-soft p-10 text-center text-ink-soft">
          這場活動還沒有菜單。從上方新增第一道菜。
        </div>
      ) : (
        <>
          {/* Editor list */}
          <ul className="space-y-3 no-print">
            {courses.map((c, i) => (
              <CourseRow
                key={c.id}
                token={token}
                course={c}
                index={i}
                isFirst={i === 0}
                isLast={i === courses.length - 1}
              />
            ))}
          </ul>

          {/* Print preview (visible only when printing) */}
          <div className="hidden print:block">
            <PrintMenu
              eventName={EVENT_LABEL[activeEvent]}
              coupleLabel={coupleLabel}
              courses={courses}
            />
          </div>
        </>
      )}
    </div>
  );
}

function CourseRow({
  token,
  course,
  index,
  isFirst,
  isLast,
}: {
  token: string;
  course: MenuCourse;
  index: number;
  isFirst: boolean;
  isLast: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [pending, start] = useTransition();

  function move(direction: -1 | 1) {
    start(async () => {
      await moveMenuCourseAction(token, course.id, direction);
    });
  }

  function remove() {
    if (!confirm(`刪除「${course.name}」？`)) return;
    start(async () => {
      await deleteMenuCourseAction(token, course.id);
    });
  }

  if (editing) {
    return (
      <li>
        <EditCourseForm
          token={token}
          course={course}
          onDone={() => setEditing(false)}
        />
      </li>
    );
  }

  return (
    <li
      className={cn(
        "card-soft p-4 sm:p-5 flex items-start gap-4 group",
        pending && "opacity-60",
      )}
    >
      <div
        className="flex-shrink-0 w-10 h-10 rounded-full bg-rouge-soft text-rouge-deep flex items-center justify-center font-serif text-lg"
        aria-hidden
      >
        {String(index + 1).padStart(2, "0")}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <h3 className="font-semibold text-[17px]">{course.name}</h3>
          {course.vegetarian && (
            <span className="pill pill-jade text-[10px]">素</span>
          )}
          {course.containsAllergen && (
            <span className="pill pill-gold text-[10px]">
              過敏：{course.containsAllergen}
            </span>
          )}
        </div>
        {course.description && (
          <p className="text-sm text-ink-soft mt-1">{course.description}</p>
        )}
      </div>

      <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity text-xs">
        <button
          type="button"
          onClick={() => move(-1)}
          disabled={isFirst}
          className="text-ink-soft hover:text-rouge disabled:opacity-30"
          aria-label="上移"
        >
          ↑
        </button>
        <button
          type="button"
          onClick={() => move(1)}
          disabled={isLast}
          className="text-ink-soft hover:text-rouge disabled:opacity-30"
          aria-label="下移"
        >
          ↓
        </button>
      </div>
      <div className="flex gap-3 text-xs opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="text-ink-soft hover:text-rouge"
        >
          編輯
        </button>
        <button
          type="button"
          onClick={remove}
          className="text-ink-soft hover:text-rouge"
        >
          刪除
        </button>
      </div>
    </li>
  );
}

function AddCourseForm({
  token,
  eventType,
}: {
  token: string;
  eventType: EventKey;
}) {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-full card-soft p-4 text-sm text-rouge hover:bg-rouge-tint/40 transition-colors no-print"
      >
        + 新增一道菜
      </button>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const fd = new FormData(form);
        fd.set("eventType", eventType);
        start(async () => {
          await addMenuCourseAction(token, fd);
          form.reset();
          setOpen(false);
        });
      }}
      className="card-soft p-5 space-y-3 no-print"
    >
      <div className="grid sm:grid-cols-2 gap-3">
        <div className="sm:col-span-2">
          <Label htmlFor="c-name">菜名 *</Label>
          <Input id="c-name" name="name" required maxLength={60} />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="c-desc">描述</Label>
          <Textarea
            id="c-desc"
            name="description"
            rows={2}
            maxLength={200}
            placeholder="例：龍蝦、鮑魚、干貝拼盤"
          />
        </div>
        <div>
          <Label htmlFor="c-allergen">過敏標註</Label>
          <Input
            id="c-allergen"
            name="containsAllergen"
            placeholder="例：甲殼類、堅果、麩質"
          />
        </div>
        <div className="flex items-center gap-2 pt-6">
          <input
            type="checkbox"
            id="c-veg"
            name="vegetarian"
            className="w-4 h-4 accent-rouge"
          />
          <Label htmlFor="c-veg" className="mb-0">
            素食版本
          </Label>
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setOpen(false)}
        >
          取消
        </Button>
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? "新增中…" : "新增菜色"}
        </Button>
      </div>
    </form>
  );
}

function EditCourseForm({
  token,
  course,
  onDone,
}: {
  token: string;
  course: MenuCourse;
  onDone: () => void;
}) {
  const [pending, start] = useTransition();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        start(async () => {
          await updateMenuCourseAction(token, course.id, fd);
          onDone();
        });
      }}
      className="card-soft p-5 space-y-3 border-rouge/40"
    >
      <div className="grid sm:grid-cols-2 gap-3">
        <div className="sm:col-span-2">
          <Label htmlFor={`name-${course.id}`}>菜名</Label>
          <Input
            id={`name-${course.id}`}
            name="name"
            required
            defaultValue={course.name}
          />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor={`d-${course.id}`}>描述</Label>
          <Textarea
            id={`d-${course.id}`}
            name="description"
            rows={2}
            defaultValue={course.description ?? ""}
          />
        </div>
        <div>
          <Label htmlFor={`a-${course.id}`}>過敏標註</Label>
          <Input
            id={`a-${course.id}`}
            name="containsAllergen"
            defaultValue={course.containsAllergen ?? ""}
          />
        </div>
        <div className="flex items-center gap-2 pt-6">
          <input
            type="checkbox"
            id={`v-${course.id}`}
            name="vegetarian"
            defaultChecked={course.vegetarian}
            className="w-4 h-4 accent-rouge"
          />
          <Label htmlFor={`v-${course.id}`} className="mb-0">
            素食版本
          </Label>
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={onDone}>
          取消
        </Button>
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? "儲存中…" : "儲存"}
        </Button>
      </div>
    </form>
  );
}

function PrintMenu({
  eventName,
  coupleLabel,
  courses,
}: {
  eventName: string;
  coupleLabel: string;
  courses: MenuCourse[];
}) {
  return (
    <div className="p-12 font-serif">
      <div className="text-center mb-12 border-b pb-8">
        <div className="text-5xl mb-4">囍</div>
        <h2 className="text-3xl mb-2">{coupleLabel}</h2>
        <p className="text-lg text-ink-soft">{eventName}・菜單</p>
      </div>
      <ol className="space-y-5 max-w-md mx-auto">
        {courses.map((c, i) => (
          <li key={c.id} className="flex items-baseline gap-4">
            <span className="text-rouge text-xl w-8">
              {String(i + 1).padStart(2, "0")}
            </span>
            <div>
              <div className="text-lg">
                {c.name}
                {c.vegetarian && (
                  <span className="text-sm ml-2 text-ink-soft">(素)</span>
                )}
              </div>
              {c.description && (
                <div className="text-sm text-ink-soft">{c.description}</div>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
