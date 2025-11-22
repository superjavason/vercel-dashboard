import { NextRequest, NextResponse } from "next/server";

/**
 * GET /api/projects - 获取项目列表
 * POST /api/projects - 获取项目列表（通过 body 传递 token）
 */
export async function POST(request: NextRequest) {
  try {
    const { token } = await request.json();

    if (!token) {
      return NextResponse.json(
        { error: "缺少 token 参数" },
        { status: 400 }
      );
    }

    // 直接调用 Vercel API
    const response = await fetch("https://api.vercel.com/v10/projects?limit=100", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        return NextResponse.json(
          { error: "Token 无效或已过期" },
          { status: 401 }
        );
      }
      throw new Error(`API 请求失败: ${response.status}`);
    }

    const data = await response.json();

    // 提取项目基本信息
    const projects = data.projects.map((project: any) => ({
      id: project.id,
      name: project.name,
      createdAt: project.createdAt,
    }));

    return NextResponse.json({ projects });
  } catch (error) {
    console.error("获取项目列表失败:", error);
    
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "获取项目列表失败" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/projects - 删除指定项目
 */
export async function DELETE(request: NextRequest) {
  try {
    const { token, projectId } = await request.json();

    if (!token || !projectId) {
      return NextResponse.json(
        { error: "缺少 token 或 projectId 参数" },
        { status: 400 }
      );
    }

    // 直接调用 Vercel API 删除项目
    const response = await fetch(`https://api.vercel.com/v9/projects/${projectId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        return NextResponse.json(
          { error: "Token 无效或已过期" },
          { status: 401 }
        );
      }
      if (response.status === 404) {
        return NextResponse.json(
          { error: "项目不存在" },
          { status: 404 }
        );
      }
      throw new Error(`删除项目失败: ${response.status}`);
    }

    return NextResponse.json({ 
      success: true,
      message: `项目 ${projectId} 已成功删除` 
    });
  } catch (error) {
    console.error("删除项目失败:", error);
    
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "删除项目失败" },
      { status: 500 }
    );
  }
}

