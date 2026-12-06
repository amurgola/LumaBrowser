package com.lumabyte.luma.vcs

class UnifiedHunks(oldText: String, newText: String, private val contextLines: Int = 3) {

    data class Range(val start1: Int, val end1: Int, val start2: Int, val end2: Int)

    private class Hunk(val s1: Int, var e1: Int, val s2: Int, var e2: Int) {
        val ranges = ArrayList<Range>()
    }

    private val old = realLines(oldText)
    private val new = realLines(newText)

    fun appendTo(out: StringBuilder, ranges: List<Range>, maxChars: Int): Boolean {
        val hunks = group(clamp(ranges))
        if (hunks.isEmpty()) return false
        for (hunk in hunks) {
            appendHunk(out, hunk)
            if (out.length > maxChars) {
                out.setLength(maxChars)
                out.append("\n… (rest of this file's diff omitted)\n")
                break
            }
        }
        return true
    }

    private fun clamp(ranges: List<Range>): List<Range> = ranges
        .map { Range(minOf(it.start1, old.size), minOf(it.end1, old.size), minOf(it.start2, new.size), minOf(it.end2, new.size)) }
        .filter { it.end1 > it.start1 || it.end2 > it.start2 }

    private fun group(ranges: List<Range>): List<Hunk> {
        val hunks = ArrayList<Hunk>()
        for (range in ranges) {
            val before = minOf(contextLines, range.start1, range.start2)
            val after = minOf(contextLines, old.size - range.end1, new.size - range.end2)
            val last = hunks.lastOrNull()
            val hunk = if (last != null && range.start1 - before <= last.e1) last
            else Hunk(range.start1 - before, range.end1, range.start2 - before, range.end2).also { hunks += it }
            hunk.e1 = maxOf(hunk.e1, range.end1 + after)
            hunk.e2 = maxOf(hunk.e2, range.end2 + after)
            hunk.ranges += range
        }
        return hunks
    }

    private fun appendHunk(out: StringBuilder, hunk: Hunk) {
        out.append("@@ -").append(span(hunk.s1, hunk.e1)).append(" +").append(span(hunk.s2, hunk.e2)).append(" @@\n")
        var line = hunk.s1
        for (range in hunk.ranges) {
            while (line < range.start1) out.append(' ').append(old[line++]).append('\n')
            for (k in range.start1 until range.end1) out.append('-').append(old[k]).append('\n')
            for (k in range.start2 until range.end2) out.append('+').append(new[k]).append('\n')
            line = range.end1
        }
        while (line < hunk.e1) out.append(' ').append(old[line++]).append('\n')
    }

    private fun span(start: Int, end: Int): String = (if (end > start) start + 1 else start).toString() + "," + (end - start)

    companion object {
        fun realLines(text: String): List<String> {
            val normalized = text.replace("\r\n", "\n").replace('\r', '\n')
            if (normalized.isEmpty()) return emptyList()
            val parts = normalized.split('\n')
            return if (normalized.endsWith("\n")) parts.dropLast(1) else parts
        }
    }
}
